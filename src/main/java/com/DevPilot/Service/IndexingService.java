package com.DevPilot.Service;

import com.DevPilot.Entity.Repository;
import com.DevPilot.Entity.User;
import com.DevPilot.Exceptions.BadRequestException;
import com.DevPilot.Exceptions.NotFoundException;
import com.DevPilot.IndexStatus;
import com.DevPilot.Repository.RepoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class IndexingService {

    private final RepoRepository repoRepository;
    private final UserService userService;
    private final GitHubApiClient gitHubApiClient;
    private final CodeChunker codeChunker;
    private final GithubLimiter rateLimiter;
    private final CodeFileFilter codeFileFilter;
    private final VectorStore vectorStore;
    private final IndexingProgressStore indexingProgressStore;

    private static final int VECTOR_BATCH_SIZE = 32;

    @Value("${app.indexing.max-file-bytes:200000}")
    private long maxFileBytes;

    @Value("${app.indexing.incremental-diff-file-cap:300}")
    private int incrementalDiffFileCap;

    // Embedding throttle: Gemini free tier allows ~30k embedding tokens per minute.
    // Stay a bit under it so estimates that run slightly low don't trip a 429.
    @Value("${app.indexing.embed-tokens-per-minute:25000}")
    private int embedTokensPerMinute;

    @Value("${app.indexing.embed-max-retries:6}")
    private int embedMaxRetries;

    private long embedWindowStartMs = 0;
    private int embedWindowTokens = 0;

    @Transactional
    public Repository startIndexing(UUID repoId, UUID userID) {

        Repository repo = repoRepository.findByIdAndUserId(repoId, userID)
                .orElseThrow(() -> new NotFoundException("Repository not found: " + repoId));

        if (repo.getIndexStatus() == IndexStatus.INDEXING && indexingProgressStore.isActive(repoId)) {
            throw new BadRequestException("Repository is already being indexed.");
        }

        repo.setIndexStatus(IndexStatus.INDEXING);
        repo.setErrorMessage(null);
        repo.setUpdatedAt(Instant.now());

        Repository saved = repoRepository.save(repo);
        indexingProgressStore.start(repoId);
        return saved;
    }

    @Async("indexingExecutor")
    public void doIndex(UUID repoId, UUID userId) {

        try {
            Repository repository = repoRepository.findByIdAndUserId(repoId, userId)
                    .orElseThrow(() -> new NotFoundException("Repository not found: " + repoId));

            User user = userService.requiredById(userId);
            String token = userService.decryptAccessToken(user);

            String currentSha = gitHubApiClient.getBranchHeadSha(
                    token,
                    repository.getOwner(),
                    repository.getName(),
                    repository.getDefaultBranch()
            );

            String lastSha = repository.getLastIndexedCommitSha();
            UUID activeGeneration = repository.getIndexGeneration();

            if (lastSha != null && lastSha.equals(currentSha) && activeGeneration != null) {
                markReady(
                        repoId,
                        repository.getFilesTotal(),
                        repository.getFilesProcessed(),
                        repository.getChunkCount(),
                        currentSha,
                        activeGeneration
                );
                return;
            }

            if (lastSha == null || activeGeneration == null) {
                runFullIndex(repository, token, currentSha);
            } else {
                boolean needsFullIndex = !runIncrementalIndex(
                        repository, token, lastSha, currentSha
                );

                if (needsFullIndex) {
                    runFullIndex(repository, token, currentSha);
                }
            }

        } catch (Exception e) {
            log.error("Indexing failed for repo {}: {}", repoId, e.getMessage(), e);
            markFailed(repoId, e.getMessage());
        }
    }

    private void runFullIndex(Repository repository, String token, String currentSha) {

        UUID repoId = repository.getId();
        UUID previousGeneration = repository.getIndexGeneration();
        UUID candidateGeneration = UUID.randomUUID();
        int processedChunk = 0;
        int totalChunks = 0;
        int fileCount = 0;

        try {
            Map<String, Object> treeResponse = gitHubApiClient.getRepoTree(
                    token,
                    repository.getOwner(),
                    repository.getName(),
                    currentSha
            );
            List<String> files = listIndexableFiles(treeResponse);
            fileCount = files.size();
            updateProgress(repoId, fileCount, 0);

            List<Document> batch = new ArrayList<>();
            for (String filePath : files) {
                Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                        token,
                        repository.getOwner(),
                        repository.getName(),
                        filePath,
                        currentSha
                );
                if (fileResponse == null || fileResponse.get("content") == null) {
                    throw new IllegalStateException("GitHub returned no content for indexed file " + filePath);
                }
                String fileContent = decodeFileContent(fileResponse);
                if (fileContent == null) {
                    throw new IllegalStateException("GitHub returned invalid content for indexed file " + filePath);
                }
                if (!fileContent.isBlank()) {
                    List<Document> chunks = codeChunker.chunkFile(
                            repoId, filePath, fileContent, currentSha, candidateGeneration
                    );
                    batch.addAll(chunks);
                    totalChunks = totalChunks + chunks.size();
                }
                if (batch.size() >= VECTOR_BATCH_SIZE) {
                    addToVectorStore(batch);
                    batch.clear();
                }
                processedChunk++;
                updateProgress(repoId, fileCount, processedChunk);
                rateLimiter.pause();
            }

            if (!batch.isEmpty()) {
                addToVectorStore(batch);
            }
            markReady(repoId, fileCount, processedChunk, totalChunks, currentSha, candidateGeneration);
        } catch (RuntimeException indexingFailure) {
            deleteVectorsForGenerationQuietly(repoId, candidateGeneration);
            throw indexingFailure;
        }

        if (previousGeneration != null && !previousGeneration.equals(candidateGeneration)) {
            deleteVectorsForGenerationQuietly(repoId, previousGeneration);
        }

        log.info("Full index: {} files into {} chunks for repo {}",
                processedChunk, totalChunks, repository.getFullName());
    }

    private boolean runIncrementalIndex(
            Repository repo, String token, String baseSha, String headSha) {

        UUID repoId = repo.getId();

        Map<String, Object> compareResponse = gitHubApiClient.compareCommits(
                token, repo.getOwner(), repo.getName(), baseSha, headSha
        );

        List<Map<String, Object>> changedFiles = extractChangedFiles(compareResponse);

        if (changedFiles.size() >= incrementalDiffFileCap) {
            log.warn("Diff for repo {} hit the file cap ({} files) - falling back to a full re-index",
                    repo.getFullName(), changedFiles.size());
            return false;
        }

        int filesTotal = repo.getFilesTotal() != null ? repo.getFilesTotal() : 0;
        int chunkCount = repo.getChunkCount() != null ? repo.getChunkCount() : 0;
        int processedCount = 0;

        updateProgress(repoId, changedFiles.size(), 0);

        for (Map<String, Object> fileChange : changedFiles) {

            String status = String.valueOf(fileChange.get("status"));
            String path = String.valueOf(fileChange.get("filename"));

            String previousPath = fileChange.get("previous_filename") != null
                    ? String.valueOf(fileChange.get("previous_filename"))
                    : null;

            boolean removed = "removed".equals(status);
            String oldPath = "renamed".equals(status) && previousPath != null ? previousPath : path;
            FileSnapshot oldFile = "added".equals(status)
                    ? FileSnapshot.NOT_INDEXED
                    : readFileSnapshot(repo, token, oldPath, baseSha);

            if (oldPath != null) deleteVectorsForFile(repoId, repo.getIndexGeneration(), oldPath);
            if (!oldPath.equals(path)) deleteVectorsForFile(repoId, repo.getIndexGeneration(), path);

            FileSnapshot newFile = removed
                    ? FileSnapshot.NOT_INDEXED
                    : reindexFile(repo, token, path, headSha, repo.getIndexGeneration());

            filesTotal += (newFile.indexed() ? 1 : 0) - (oldFile.indexed() ? 1 : 0);
            chunkCount += newFile.chunks() - oldFile.chunks();

            processedCount++;

            updateProgress(repoId, changedFiles.size(), processedCount);

            rateLimiter.pause();
        }

        markReady(
                repoId,
                Math.max(filesTotal, 0),
                Math.max(filesTotal, 0),
                Math.max(chunkCount, 0),
                headSha,
                repo.getIndexGeneration()
        );

        log.info("Incremental index: {} changed files, {} files and {} chunks for repo {}",
                changedFiles.size(), filesTotal, chunkCount, repo.getFullName());

        return true;
    }

    private FileSnapshot reindexFile(
            Repository repo, String token, String path, String commitSha, UUID indexGeneration) {

        if (!codeFileFilter.isPathEligible(path)) {
            return FileSnapshot.NOT_INDEXED;
        }

        Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                token, repo.getOwner(), repo.getName(), path, commitSha
        );

        return snapshotFileResponse(repo, path, fileResponse, commitSha, true, indexGeneration);
    }

    private FileSnapshot readFileSnapshot(Repository repo, String token, String path, String commitSha) {
        if (!codeFileFilter.isPathEligible(path)) {
            return FileSnapshot.NOT_INDEXED;
        }

        Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                token, repo.getOwner(), repo.getName(), path, commitSha
        );
        return snapshotFileResponse(repo, path, fileResponse, commitSha, false, repo.getIndexGeneration());
    }

    private FileSnapshot snapshotFileResponse(
            Repository repo, String path, Map<String, Object> fileResponse, String commitSha,
            boolean storeVectors, UUID indexGeneration) {
        if (fileResponse == null) {
            throw new IllegalStateException("GitHub returned no content for indexed file " + path);
        }

        String content = decodeFileContent(fileResponse);
        if (content == null) {
            throw new IllegalStateException("GitHub returned invalid content for indexed file " + path);
        }

        byte[] contentBytes = content.getBytes(StandardCharsets.UTF_8);
        Object declaredSize = fileResponse.get("size");
        long size = declaredSize instanceof Number number ? number.longValue() : contentBytes.length;
        if (size <= 0 || size > maxFileBytes || contentBytes.length > maxFileBytes) {
            return FileSnapshot.NOT_INDEXED;
        }

        List<Document> chunks = content.isBlank()
                ? List.of()
                : codeChunker.chunkFile(repo.getId(), path, content, commitSha, indexGeneration);
        if (storeVectors && !chunks.isEmpty()) {
            addToVectorStore(chunks);
        }
        return new FileSnapshot(true, chunks.size());
    }

    private record FileSnapshot(boolean indexed, int chunks) {
        private static final FileSnapshot NOT_INDEXED = new FileSnapshot(false, 0);
    }

    // ---------------------------------------------------------------------
    // Embedding throttle + retry
    // ---------------------------------------------------------------------

    /**
     * Sends documents to the vector store (which calls the embedding API),
     * keeping the number of embedded tokens per minute under the configured
     * budget and retrying when the API still answers 429 / RESOURCE_EXHAUSTED.
     *
     * synchronized: the Gemini quota is shared by every indexing job running in
     * this app, so all jobs draw from the same per-minute budget.
     */
    private synchronized void addToVectorStore(List<Document> docs) {
        if (docs == null || docs.isEmpty()) {
            return;
        }

        int tokens = estimateTokens(docs);
        long now = System.currentTimeMillis();

        // Start a new one-minute window if the previous one has passed.
        if (now - embedWindowStartMs >= 60_000) {
            embedWindowStartMs = now;
            embedWindowTokens = 0;
        }

        // If this batch would push us over the budget, wait for the window to reset.
        if (embedWindowTokens > 0 && embedWindowTokens + tokens > embedTokensPerMinute) {
            long waitMs = 60_000 - (now - embedWindowStartMs);
            if (waitMs > 0) {
                log.info("Embedding throttle: ~{} tokens used this minute, waiting {} ms",
                        embedWindowTokens, waitMs);
                sleep(waitMs);
            }
            embedWindowStartMs = System.currentTimeMillis();
            embedWindowTokens = 0;
        }

        addWithRetry(docs);
        embedWindowTokens += tokens;
    }

    private void addWithRetry(List<Document> docs) {
        for (int attempt = 1; ; attempt++) {
            try {
                vectorStore.add(docs);
                return;
            } catch (RuntimeException e) {
                if (attempt >= embedMaxRetries || !isRateLimit(e)) {
                    throw e;
                }
                long backoffMs = 15_000L * attempt; // 15s, 30s, 45s ...
                log.warn("Embedding rate-limited (attempt {}/{}), retrying in {} ms",
                        attempt, embedMaxRetries, backoffMs);
                sleep(backoffMs);
                // The quota window has effectively restarted after waiting.
                embedWindowStartMs = System.currentTimeMillis();
                embedWindowTokens = 0;
            }
        }
    }

    /** Rough token estimate: code averages ~3-4 characters per token; use 3 to be safe. */
    private int estimateTokens(List<Document> docs) {
        long chars = 0;
        for (Document doc : docs) {
            String text = doc.getText();
            if (text != null) {
                chars += text.length();
            }
        }
        return (int) Math.min(Integer.MAX_VALUE, chars / 3 + 1);
    }

    private boolean isRateLimit(Throwable e) {
        for (Throwable t = e; t != null; t = t.getCause()) {
            String msg = t.getMessage();
            if (msg != null && (msg.contains("429") || msg.contains("RESOURCE_EXHAUSTED"))) {
                return true;
            }
        }
        return false;
    }

    private void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Indexing interrupted while waiting for embedding quota", ie);
        }
    }

    private void updateProgress(UUID repoId, int filesTotal, int filesProcessed) {
        indexingProgressStore.update(repoId, filesTotal, filesProcessed);
    }

    private void deleteVectorsForFile(UUID repoId, UUID indexGeneration, String filePath) {
        FilterExpressionBuilder b = new FilterExpressionBuilder();

        vectorStore.delete(
                b.and(
                        b.eq("repositoryId", repoId.toString()),
                        b.eq(RagSettings.METADATA_INDEX_GENERATION, indexGeneration.toString())
                ).build()
        );
    }

    private void deleteVectorsForGeneration(UUID repoId, UUID indexGeneration) {
        FilterExpressionBuilder b = new FilterExpressionBuilder();
        vectorStore.delete(
                b.and(
                        b.eq(RagSettings.METADATA_REPO_ID, repoId.toString()),
                        b.eq(RagSettings.METADATA_INDEX_GENERATION, indexGeneration.toString())
                ).build()
        );
    }

    private void deleteVectorsForGenerationQuietly(UUID repoId, UUID indexGeneration) {
        try {
            deleteVectorsForGeneration(repoId, indexGeneration);
        } catch (RuntimeException cleanupFailure) {
            log.warn("Could not clean up staged vectors for repo {} generation {}: {}",
                    repoId, indexGeneration, cleanupFailure.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> extractChangedFiles(
            Map<String, Object> compareResponse) {

        if (compareResponse == null || !(compareResponse.get("files") instanceof List<?> list)) {
            throw new IllegalStateException("GitHub compare response is missing its files list.");
        }

        List<Map<String, Object>> result = new ArrayList<>();

        for (Object item : list) {
            if (!(item instanceof Map<?, ?> map)) {
                throw new IllegalStateException("GitHub compare response contains a malformed file entry.");
            }
            Object filename = map.get("filename");
            Object status = map.get("status");
            if (!(filename instanceof String path) || path.isBlank() ||
                    !(status instanceof String fileStatus) ||
                    !List.of("added", "modified", "removed", "renamed").contains(fileStatus)) {
                throw new IllegalStateException("GitHub compare response contains an invalid file entry.");
            }
            if ("renamed".equals(fileStatus) &&
                    (!(map.get("previous_filename") instanceof String previousPath) || previousPath.isBlank())) {
                throw new IllegalStateException("GitHub compare response is missing a renamed file's previous path.");
            }
            result.add((Map<String, Object>) map);
        }

        return result;
    }

    private List<String> listIndexableFiles(Map<String, Object> treeResponse) {

        if (treeResponse == null || !(treeResponse.get("tree") instanceof List<?> entries)) {
            throw new IllegalStateException("GitHub tree response is missing its entries list.");
        }

        List<String> eligible = new ArrayList<>();

        for (Object item : entries) {

            if (!(item instanceof Map<?, ?> entry)) {
                throw new IllegalStateException("GitHub tree response contains a malformed entry.");
            }

            String type = entry.get("type") != null
                    ? entry.get("type").toString() : "";

            if ("tree".equals(type) || "commit".equals(type)) {
                continue;
            }
            if (!"blob".equals(type)) {
                throw new IllegalStateException("GitHub tree response contains an unknown entry type.");
            }

            if (!(entry.get("path") instanceof String path) || path.isBlank() ||
                    !(entry.get("size") instanceof Number num)) {
                throw new IllegalStateException("GitHub tree response contains a blob without a path or size.");
            }

            long size = num.longValue();

            if (codeFileFilter.isEligible(path, size, maxFileBytes)) {
                eligible.add(path);
            }
        }

        return eligible;
    }

    private String decodeFileContent(Map<String, Object> fileResponse) {

        if (fileResponse == null) {
            return null;
        }

        Object contentObj = fileResponse.get("content");

        if (contentObj == null) {
            return null;
        }

        String raw = contentObj.toString();

        Object encodingObj = fileResponse.get("encoding");

        if ("base64".equalsIgnoreCase(String.valueOf(encodingObj))) {
            String cleaned = raw.replaceAll("\\s+", "");
            byte[] decoded = Base64.getDecoder().decode(cleaned);
            return new String(decoded, StandardCharsets.UTF_8);
        }

        return raw;
    }

    @Transactional
    protected void markReady(
            UUID repoId,
            int filesTotal,
            int filesProcessed,
            int chunkCount,
            String commitSha,
            UUID indexGeneration) {

        repoRepository.findById(repoId).ifPresent(repo -> {
            repo.setFilesTotal(filesTotal);
            repo.setFilesProcessed(filesProcessed);
            repo.setChunkCount(chunkCount);
            repo.setIndexStatus(IndexStatus.READY);
            repo.setIndexedAt(Instant.now());
            repo.setErrorMessage(null);
            repo.setLastIndexedCommitSha(commitSha);
            repo.setIndexGeneration(indexGeneration);
            repo.setUpdatedAt(Instant.now());

            repoRepository.save(repo);
            indexingProgressStore.finish(repoId);
        });
    }

    @Transactional
    protected void markFailed(UUID repoId, String errorMessage) {

        repoRepository.findById(repoId).ifPresent(repo -> {
            repo.setIndexStatus(IndexStatus.FAILED);
            repo.setLastIndexedCommitSha(null);
            repo.setErrorMessage(
                    errorMessage != null ? errorMessage : "Indexing failed"
            );
            repo.setUpdatedAt(Instant.now());

            repoRepository.save(repo);
            indexingProgressStore.finish(repoId);
        });
    }

}
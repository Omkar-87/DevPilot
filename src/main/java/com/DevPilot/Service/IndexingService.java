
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

            if (lastSha != null && lastSha.equals(currentSha)) {
                markReady(
                        repoId,
                        repository.getFilesTotal(),
                        repository.getFilesProcessed(),
                        repository.getChunkCount(),
                        currentSha
                );
                return;
            }

            if (lastSha == null) {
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

        deleteAllVectorsForRepo(repoId);
        resetRepositoryCounts(repoId);

        Map<String, Object> treeResponse = gitHubApiClient.getRepoTree(
                token,
                repository.getOwner(),
                repository.getName(),
                currentSha
        );

        List<String> files = listIndexableFiles(treeResponse);

        updateProgress(repoId, files.size(), 0);

        List<Document> batch = new ArrayList<>();

        int processedChunk = 0;
        int totalChunks = 0;

        for (String filePath : files) {

            try {
                Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                        token,
                        repository.getOwner(),
                        repository.getName(),
                        filePath,
                        currentSha
                );

                String fileContent = decodeFileContent(fileResponse);

                if (fileContent != null && !fileContent.isBlank()) {

                    List<Document> chunks = codeChunker.chunkFile(
                            repoId, filePath, fileContent, currentSha
                    );

                    batch.addAll(chunks);
                    totalChunks = totalChunks + chunks.size();
                }

                if (batch.size() >= VECTOR_BATCH_SIZE) {
                    vectorStore.add(batch);
                    batch.clear();
                }

            } catch (Exception fileEx) {
                log.error("Indexing file {} in repo {} failed: {}",
                        filePath, repository.getFullName(), fileEx.getMessage());
                throw new IllegalStateException("Failed to index file " + filePath, fileEx);
            }

            processedChunk++;
            updateProgress(repoId, files.size(), processedChunk);

            rateLimiter.pause();
        }

        if (!batch.isEmpty()) {
            vectorStore.add(batch);
            batch.clear();
        }

        markReady(repoId, files.size(), processedChunk, totalChunks, currentSha);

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

            if (oldPath != null) deleteVectorsForFile(repoId, oldPath);
            if (!oldPath.equals(path)) deleteVectorsForFile(repoId, path);

            FileSnapshot newFile = removed
                    ? FileSnapshot.NOT_INDEXED
                    : reindexFile(repo, token, path, headSha);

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
                headSha
        );

        log.info("Incremental index: {} changed files, {} files and {} chunks for repo {}",
                changedFiles.size(), filesTotal, chunkCount, repo.getFullName());

        return true;
    }

    private FileSnapshot reindexFile(Repository repo, String token, String path, String commitSha) {

        if (!codeFileFilter.isPathEligible(path)) {
            return FileSnapshot.NOT_INDEXED;
        }

        Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                token, repo.getOwner(), repo.getName(), path, commitSha
        );

        return snapshotFileResponse(repo, path, fileResponse, commitSha, true);
    }

    private FileSnapshot readFileSnapshot(Repository repo, String token, String path, String commitSha) {
        if (!codeFileFilter.isPathEligible(path)) {
            return FileSnapshot.NOT_INDEXED;
        }

        Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                token, repo.getOwner(), repo.getName(), path, commitSha
        );
        return snapshotFileResponse(repo, path, fileResponse, commitSha, false);
    }

    private FileSnapshot snapshotFileResponse(
            Repository repo, String path, Map<String, Object> fileResponse, String commitSha,
            boolean storeVectors) {
        if (fileResponse == null) {
            return FileSnapshot.NOT_INDEXED;
        }

        String content = decodeFileContent(fileResponse);
        if (content == null) {
            return FileSnapshot.NOT_INDEXED;
        }

        byte[] contentBytes = content.getBytes(StandardCharsets.UTF_8);
        Object declaredSize = fileResponse.get("size");
        long size = declaredSize instanceof Number number ? number.longValue() : contentBytes.length;
        if (size <= 0 || size > maxFileBytes || contentBytes.length > maxFileBytes) {
            return FileSnapshot.NOT_INDEXED;
        }

        List<Document> chunks = content.isBlank()
                ? List.of()
                : codeChunker.chunkFile(repo.getId(), path, content, commitSha);
        if (storeVectors && !chunks.isEmpty()) {
            vectorStore.add(chunks);
        }
        return new FileSnapshot(true, chunks.size());
    }

    private record FileSnapshot(boolean indexed, int chunks) {
        private static final FileSnapshot NOT_INDEXED = new FileSnapshot(false, 0);
    }

    private void updateProgress(UUID repoId, int filesTotal, int filesProcessed) {
        indexingProgressStore.update(repoId, filesTotal, filesProcessed);
    }

    @Transactional
    protected void resetRepositoryCounts(UUID repoId) {
        repoRepository.findById(repoId).ifPresent(repo -> {
            repo.setFilesTotal(0);
            repo.setFilesProcessed(0);
            repo.setChunkCount(0);
            repo.setUpdatedAt(Instant.now());
            repoRepository.save(repo);
        });
    }

    private void deleteVectorsForFile(UUID repoId, String filePath) {
        FilterExpressionBuilder b = new FilterExpressionBuilder();

        vectorStore.delete(
                b.and(
                        b.eq("repositoryId", repoId.toString()),
                        b.eq("filePath", filePath)
                ).build()
        );
    }

    private void deleteAllVectorsForRepo(UUID repoId) {

        FilterExpressionBuilder b = new FilterExpressionBuilder();

        vectorStore.delete(
                b.eq("repositoryId", repoId.toString()).build()
        );
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> extractChangedFiles(
            Map<String, Object> compareResponse) {

        if (compareResponse == null ||
                !(compareResponse.get("files") instanceof List<?> list)) {
            return List.of();
        }

        List<Map<String, Object>> result = new ArrayList<>();

        for (Object item : list) {
            if (item instanceof Map<?, ?> map) {
                result.add((Map<String, Object>) map);
            }
        }

        return result;
    }

    @SuppressWarnings("unchecked")
    private List<String> listIndexableFiles(Map<String, Object> treeResponse) {

        if (treeResponse == null ||
                !(treeResponse.get("tree") instanceof List<?> entries)) {
            return List.of();
        }

        List<String> eligible = new ArrayList<>();

        for (Object item : entries) {

            if (!(item instanceof Map<?, ?> entry)) {
                continue;
            }

            String type = entry.get("type") != null
                    ? entry.get("type").toString() : "";

            if (!"blob".equals(type)) {
                continue;
            }

            String path = entry.get("path") != null
                    ? entry.get("path").toString() : "";

            long size = entry.get("size") instanceof Number num
                    ? num.longValue() : 0L;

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
            String commitSha) {

        repoRepository.findById(repoId).ifPresent(repo -> {
            repo.setFilesTotal(filesTotal);
            repo.setFilesProcessed(filesProcessed);
            repo.setChunkCount(chunkCount);
            repo.setIndexStatus(IndexStatus.READY);
            repo.setIndexedAt(Instant.now());
            repo.setErrorMessage(null);
            repo.setLastIndexedCommitSha(commitSha);
            repo.setUpdatedAt(Instant.now());

            repoRepository.save(repo);
            indexingProgressStore.finish(repoId);
        });
    }

    @Transactional
    protected void markFailed(UUID repoId, String errorMessage) {

        repoRepository.findById(repoId).ifPresent(repo -> {
            repo.setIndexStatus(IndexStatus.FAILED);
            repo.setErrorMessage(
                    errorMessage != null ? errorMessage : "Indexing failed"
            );
            repo.setUpdatedAt(Instant.now());

            repoRepository.save(repo);
            indexingProgressStore.finish(repoId);
        });
    }

}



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
    private final RepoService repoService;
    private final UserService userService;
    private final GitHubApiClient gitHubApiClient;
    private final CodeChunker codeChunker;
    private final GithubLimiter rateLimiter;
    private final CodeFileFilter codeFileFilter;
    private final VectorStore vectorStore;

    private static final int VECTOR_BATCH_SIZE = 32;
    private static final int PROGRESS_UPDATE_EVERY_FILES = 5;

    private final long maxFileBytes = 200000;
    private final int incrementalDiffFileCap = 300;

    @Transactional
    public Repository startIndexing(UUID repoId, UUID userID) {

        Repository repo = repoRepository.findByIdAndUserId(repoId, userID)
                .orElseThrow(() -> new NotFoundException("Repository not found: " + repoId));

        if (repo.getIndexStatus() == IndexStatus.INDEXING) {
            throw new BadRequestException("Repository is already being indexed.");
        }

        repo.setIndexStatus(IndexStatus.INDEXING);
        repo.setFilesTotal(0);
        repo.setFilesProcessed(0);
        repo.setChunkCount(0);
        repo.setErrorMessage(null);
        repo.setUpdatedAt(Instant.now());

        return repoRepository.save(repo);
    }

    @Async("indexingExecutor")
    public void doIndex(UUID repoId, UUID userId) {

        try {
            Repository repository = repoRepository.findByIdAndUserId(repoId, userId)
                    .orElseThrow(() -> new NotFoundException("Repository not found: " + repoId));

            User user = userService.requiredByid(userId);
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

        Map<String, Object> treeResponse = gitHubApiClient.getRepoTree(
                token,
                repository.getOwner(),
                repository.getName(),
                repository.getDefaultBranch()
        );
        if (Boolean.TRUE.equals(treeResponse.get("truncated"))) {
            throw new IllegalStateException(
                    "GitHub returned an incomplete repository tree."
            );
        }

        List<String> files = listIndexableFiles(treeResponse);

        updateProgress(repoId, files.size(), 0, 0, IndexStatus.INDEXING, null);

        List<Document> batch = new ArrayList<>();

        int processedChunk = 0;
        int totalChunks = 0;

        for (String filePath : files) {

            try {
                Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                        token,
                        repository.getOwner(),
                        repository.getName(),
                        filePath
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
                throw new IllegalStateException(
                        "Failed to index file: " + filePath, fileEx
                );
            }

            processedChunk++;

            if (processedChunk % PROGRESS_UPDATE_EVERY_FILES == 0) {
                updateProgress(
                        repoId,
                        files.size(),
                        processedChunk,
                        totalChunks,
                        IndexStatus.INDEXING,
                        null
                );
            }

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

        updateProgress(repoId, changedFiles.size(), 0, chunkCount, IndexStatus.INDEXING, null);

        for (Map<String, Object> fileChange : changedFiles) {

            String status = String.valueOf(fileChange.get("status"));
            String path = String.valueOf(fileChange.get("filename"));

            String previousPath = fileChange.get("previous_filename") != null
                    ? String.valueOf(fileChange.get("previous_filename"))
                    : null;

            try {
                switch (status) {

                    case "removed" -> {
                        deleteVectorsForFile(repoId, path);
                        filesTotal--;
                    }

                    case "renamed" -> {
                        if (previousPath != null) {
                            deleteVectorsForFile(repoId, previousPath);
                        }

                        deleteVectorsForFile(repoId, path);
                        chunkCount += reindexFile(repo, token, path, headSha);
                    }

                    case "added" -> {
                        deleteVectorsForFile(repoId, path);
                        chunkCount += reindexFile(repo, token, path, headSha);
                        filesTotal++;
                    }

                    default -> {
                        deleteVectorsForFile(repoId, path);
                        chunkCount += reindexFile(repo, token, path, headSha);
                    }
                }

            } catch (Exception fileEx) {
            throw new IllegalStateException(
                    "Failed to index changed file: " + path, fileEx
            );
        }

            processedCount++;

            if (processedCount % PROGRESS_UPDATE_EVERY_FILES == 0) {
                updateProgress(
                        repoId,
                        changedFiles.size(),
                        processedCount,
                        chunkCount,
                        IndexStatus.INDEXING,
                        null
                );
            }

            rateLimiter.pause();
        }

        markReady(
                repoId,
                Math.max(filesTotal, 0),
                Math.max(filesTotal, 0),
                Math.max(chunkCount, 0),
                headSha
        );

        log.info("Incremental index: {} changed files, running chunk estimate {}, for repo {}",
                changedFiles.size(), chunkCount, repo.getFullName());

        return true;
    }

    private int reindexFile(Repository repo, String token, String path, String commitSha) {

        if (!codeFileFilter.isPathEligible(path)) {
            return 0;
        }

        Map<String, Object> fileResponse = gitHubApiClient.getFileContent(
                token, repo.getOwner(), repo.getName(), path
        );

        String content = decodeFileContent(fileResponse);

        if (content == null || content.isBlank()) {
            return 0;
        }

        if (content.getBytes(StandardCharsets.UTF_8).length > maxFileBytes) {
            return 0;
        }

        List<Document> chunks = codeChunker.chunkFile(
                repo.getId(), path, content, commitSha
        );

        if (chunks.isEmpty()) {
            return 0;
        }

        vectorStore.add(chunks);

        return chunks.size();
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
    protected void updateProgress(
            UUID repoId,
            int filesTotal,
            int filesProcessed,
            int chunkCount,
            IndexStatus status,
            String errorMessage) {

        repoRepository.findById(repoId).ifPresent(repo -> {
            repo.setFilesTotal(filesTotal);
            repo.setFilesProcessed(filesProcessed);
            repo.setChunkCount(chunkCount);
            repo.setIndexStatus(status);
            repo.setErrorMessage(errorMessage);
            repo.setUpdatedAt(Instant.now());

            repoRepository.save(repo);
        });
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
        });
    }
}

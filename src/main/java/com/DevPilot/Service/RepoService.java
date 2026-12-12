package com.DevPilot.Service;

import com.DevPilot.DTO.IndexStatusReponse;
import com.DevPilot.DTO.RepositoryResponse;
import com.DevPilot.Entity.Repository;
import com.DevPilot.Entity.User;
import com.DevPilot.Exceptions.BadRequestException;
import com.DevPilot.Exceptions.NotFoundException;
import com.DevPilot.Repository.RepoRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientResponseException;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class RepoService {
    private final UserService userService;
    private  final RepoRepository repoRepository;
    private  final GitHubApiClient gitHubApiClient;
    private final VectorStore vectorStore;
    private final IndexingProgressStore indexingProgressStore;

    @Transactional
    public List<RepositoryResponse> syncRepo(UUID userId)
    {
        User user=userService.requiredById(userId);
        String token=userService.decryptAccessToken(user);
        List<Map<String,Object>>allRepo=gitHubApiClient.listUserRepos(token);
        Set<Long> remoteRepoIds = new HashSet<>();
        for(Map<String,Object>remote:allRepo)
        {
            Object remoteId = remote.get("id");
            if (!(remoteId instanceof Number ghRepoIdValue)) {
                throw new IllegalStateException("GitHub repository response is missing a numeric id.");
            }
            Long ghRepoId = ghRepoIdValue.longValue();
            remoteRepoIds.add(ghRepoId);
            Repository repo = repoRepository.findByUserIdAndGhRepoId(userId, ghRepoId)
                    .orElseGet(Repository::new);
            String fullName = (String) remote.get("full_name");
            String name = (String) remote.get("name");
            String owner = extractOwnerLogin(remote, fullName, user.getGitHubusername());
            boolean isPrivate = Boolean.TRUE.equals(remote.get("private"));
            String defaultBranch = remote.get("default_branch") != null
                    ? (String) remote.get("default_branch")
                    : "main";
            String language = (String) remote.get("language");
            String htmlUrl = (String) remote.get("html_url");
            String description = (String) remote.get("description");

            repo.setUserId(userId);
            repo.setGhRepoId(ghRepoId);
            repo.setOwner(owner);
            repo.setName(name);
            repo.setFullName(fullName);
            repo.setPrivate(isPrivate);
            repo.setExternalPublic(false);
            repo.setDefaultBranch(defaultBranch);
            repo.setLanguage(language);
            repo.setHtmlUrl(htmlUrl);
            repo.setDescription(description);
            repoRepository.save(repo);
        }

        // The API response is fully paginated before reconciliation, so repositories
        // missing from this successful response are no longer accessible to this user.
        List<Repository> staleRepos = repoRepository.findByUserIdOrderByFullNameAsc(userId).stream()
                .filter(repo -> !repo.isExternalPublic() && !remoteRepoIds.contains(repo.getGhRepoId()))
                .toList();
        for (Repository staleRepo : staleRepos) {
            deleteVectorsForRepository(staleRepo.getId());
            indexingProgressStore.finish(staleRepo.getId());
            repoRepository.delete(staleRepo);
        }

        return repoRepository.findByUserIdOrderByFullNameAsc(userId).stream()
                .map(this::toResponse)
                .toList();

        }


    public RepositoryResponse toResponse(Repository repo) {
        repo = recoverInterruptedIndexing(repo);
        IndexingProgressStore.Progress progress = repo.getIndexStatus() == com.DevPilot.IndexStatus.INDEXING
                ? indexingProgressStore.get(repo.getId())
                : new IndexingProgressStore.Progress(0, 0);
        return  new RepositoryResponse(repo.getId(),
                repo.getGhRepoId(),
                repo.getOwner(),
                repo.getName(),
                repo.getFullName(),
                repo.isPrivate(),
                repo.getDefaultBranch(),
                repo.getLanguage(),
                repo.getHtmlUrl(),
                repo.getDescription(),
                repo.getIndexStatus(),
                repo.getIndexedAt(),
                repo.getChunkCount(),
                repo.getFilesTotal(),
                repo.getFilesProcessed(),
                repo.getErrorMessage(),
                progress.filesTotal(),
                progress.filesProcessed()
        );
    }

    @Transactional
    public Repository addPublicRepository(UUID userId, String repositoryUrl) {
        GitHubCoordinates coordinates = parsePublicRepositoryUrl(repositoryUrl);
        User user = userService.requiredById(userId);
        String token = userService.decryptAccessToken(user);
        Map<String, Object> remote;
        try {
            remote = gitHubApiClient.getRepository(token, coordinates.owner(), coordinates.name());
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 404) {
                throw new BadRequestException("That GitHub repository was not found or is not publicly accessible.");
            }
            throw exception;
        }
        if (remote == null) {
            throw new IllegalStateException("GitHub returned an empty repository response.");
        }
        if (Boolean.TRUE.equals(remote.get("private"))) {
            throw new BadRequestException("That repository is private. Enter a public GitHub repository URL.");
        }
        if (!Boolean.FALSE.equals(remote.get("private"))) {
            throw new IllegalStateException("GitHub repository response is missing its visibility.");
        }

        Object idValue = remote.get("id");
        if (!(idValue instanceof Number repositoryId)) {
            throw new IllegalStateException("GitHub repository response is missing its numeric id.");
        }
        String fullName = requiredString(remote, "full_name");
        String name = requiredString(remote, "name");
        String owner = extractOwnerLogin(remote, fullName, coordinates.owner());
        String defaultBranch = remote.get("default_branch") instanceof String branch && !branch.isBlank()
                ? branch : "main";
        String htmlUrl = remote.get("html_url") instanceof String url && !url.isBlank()
                ? url : "https://github.com/" + fullName;
        String language = remote.get("language") instanceof String value ? value : null;
        String description = remote.get("description") instanceof String value ? value : null;

        Optional<Repository> existing = repoRepository.findByUserIdAndGhRepoId(userId, repositoryId.longValue());
        Repository repo = existing.orElseGet(Repository::new);
        repo.setUserId(userId);
        repo.setGhRepoId(repositoryId.longValue());
        repo.setOwner(owner);
        repo.setName(name);
        repo.setFullName(fullName);
        repo.setPrivate(false);
        repo.setDefaultBranch(defaultBranch);
        repo.setLanguage(language);
        repo.setHtmlUrl(htmlUrl);
        repo.setDescription(description);
        if (existing.isEmpty()) {
            repo.setExternalPublic(true);
        }
        return repoRepository.save(repo);
    }

    private String requiredString(Map<String, Object> response, String key) {
        Object value = response.get(key);
        if (!(value instanceof String text) || text.isBlank()) {
            throw new IllegalStateException("GitHub repository response is missing " + key + ".");
        }
        return text;
    }

    private GitHubCoordinates parsePublicRepositoryUrl(String value) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException("Enter a public GitHub repository URL.");
        }
        try {
            URI uri = new URI(value.trim());
            String host = uri.getHost();
            if (!"https".equalsIgnoreCase(uri.getScheme()) || host == null ||
                    !(host.equalsIgnoreCase("github.com") || host.equalsIgnoreCase("www.github.com")) ||
                    uri.getRawUserInfo() != null || (uri.getPort() != -1 && uri.getPort() != 443)) {
                throw new BadRequestException("Enter a GitHub URL like https://github.com/owner/repository.");
            }

            String path = uri.getPath();
            while (path != null && path.startsWith("/")) path = path.substring(1);
            while (path != null && path.endsWith("/")) path = path.substring(0, path.length() - 1);
            String[] segments = path == null ? new String[0] : path.split("/", -1);
            if (segments.length != 2 || !segments[0].matches("[A-Za-z0-9-]+")) {
                throw new BadRequestException("Enter a GitHub repository URL like https://github.com/owner/repository.");
            }

            String repoName = segments[1];
            if (repoName.toLowerCase(Locale.ROOT).endsWith(".git")) {
                repoName = repoName.substring(0, repoName.length() - 4);
            }
            if (repoName.isBlank() || !repoName.matches("[A-Za-z0-9_.-]+")) {
                throw new BadRequestException("Enter a valid GitHub repository URL.");
            }
            return new GitHubCoordinates(segments[0], repoName);
        } catch (URISyntaxException exception) {
            throw new BadRequestException("Enter a valid GitHub repository URL.");
        }
    }

    private record GitHubCoordinates(String owner, String name) {}
    @SuppressWarnings("unchecked")
    private String extractOwnerLogin(Map<String, Object> remote, String fullName, String fallback) {
        Object ownerObj = remote.get("owner");
        if (ownerObj instanceof Map<?, ?> ownerMap) {
            Object login = ownerMap.get("login");
            if (login != null) {
                return login.toString();
            }
        }
        if (fullName != null && fullName.contains("/")) {
            return fullName.split("/", 2)[0];
        }
        return fallback;
    }
    public List<RepositoryResponse> fetchRepos(UUID userId)
    {
       return repoRepository.findByUserIdOrderByFullNameAsc(userId).stream().map(this::toResponse).toList();
    }
    public IndexStatusReponse findStatus(UUID userId, UUID repoId) {
        Repository repo = recoverInterruptedIndexing(requireOwned(repoId, userId));
        IndexingProgressStore.Progress progress = repo.getIndexStatus() == com.DevPilot.IndexStatus.INDEXING
                ? indexingProgressStore.get(repo.getId())
                : new IndexingProgressStore.Progress(0, 0);
        return new IndexStatusReponse(repo.getId(),
                repo.getIndexStatus(),
                repo.getFilesTotal(),
                repo.getFilesProcessed(),
                repo.getChunkCount(),
                repo.getIndexedAt(),
                repo.getErrorMessage(),
                progress.filesTotal(),
                progress.filesProcessed());
    }
    @Transactional
    public Repository requireOwned(UUID repoId, UUID userId) {
        return repoRepository.findByIdAndUserId(repoId, userId)
                .orElseThrow(() -> new NotFoundException("Repository not found: " + repoId));

    }

    private void deleteVectorsForRepository(UUID repositoryId) {
        FilterExpressionBuilder builder = new FilterExpressionBuilder();
        vectorStore.delete(builder.eq("repositoryId", repositoryId.toString()).build());
    }

    private Repository recoverInterruptedIndexing(Repository repo) {
        if (repo.getIndexStatus() == com.DevPilot.IndexStatus.INDEXING
                && !indexingProgressStore.isActive(repo.getId())) {
            repo.setIndexStatus(com.DevPilot.IndexStatus.FAILED);
            repo.setErrorMessage("Indexing was interrupted. Retry indexing to resume.");
            return repoRepository.save(repo);
        }
        return repo;
    }


}

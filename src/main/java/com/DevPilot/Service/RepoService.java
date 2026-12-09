
package com.DevPilot.Service;

import com.DevPilot.DTO.IndexStatusReponse;
import com.DevPilot.DTO.RepositoryResponse;
import com.DevPilot.Entity.Repository;
import com.DevPilot.Entity.User;
import com.DevPilot.Exceptions.NotFoundException;
import com.DevPilot.Repository.RepoRepository;
import com.DevPilot.IndexStatus;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class RepoService {

    private final UserService userService;
    private final RepoRepository repoRepository;
    private final GitHubApiClient gitHubApiClient;

    @Transactional
    public List<RepositoryResponse> syncRepo(UUID userId) {

        User user = userService.requiredByid(userId);
        String token = userService.decryptAccessToken(user);

        List<Map<String, Object>> allRepo =
                gitHubApiClient.listUserRepos(token);

        List<Repository> saved = new ArrayList<>();

        for (Map<String, Object> remote : allRepo) {


            Object remoteId = remote.get("id");

            if (!(remoteId instanceof Number number)) {
                continue;
            }

            Long ghRepoId = number.longValue();


            Repository repo = repoRepository
                    .findByUserIdAndGhRepoId(userId, ghRepoId)
                    .orElse(new Repository());

            String fullName = (String) remote.get("full_name");
            String name = (String) remote.get("name");

            String owner = extractOwnerLogin(
                    remote, fullName, user.getGitHubusername()
            );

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
            repo.setDefaultBranch(defaultBranch);
            repo.setLanguage(language);
            repo.setHtmlUrl(htmlUrl);
            repo.setDescription(description);

            saved.add(repoRepository.save(repo));
        }

        return saved.stream()
                .sorted(Comparator.comparing(
                        Repository::getFullName,
                        String.CASE_INSENSITIVE_ORDER
                ))
                .map(this::toResponse)
                .toList();
    }

    public RepositoryResponse toResponse(Repository repo) {

        return new RepositoryResponse(
                repo.getId(),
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
                repo.getErrorMessage()
        );
    }

    @SuppressWarnings("unchecked")
    private String extractOwnerLogin(
            Map<String, Object> remote,
            String fullName,
            String fallback
    ) {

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

    public List<RepositoryResponse> fetchRepos(UUID userId) {

        return repoRepository
                .findByUserIdOrderByFullNameAsc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public IndexStatusReponse findStatus(UUID userId, UUID repoId) {

        // repoId is your application's UUID, not GitHub's Long ID
        Repository repo = repoRepository
                .findByIdAndUserId(repoId, userId)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Repository not found: " + repoId
                        )
                );

        return new IndexStatusReponse(
                repo.getId(),
                repo.getIndexStatus(),
                repo.getFilesTotal(),
                repo.getFilesProcessed(),
                repo.getChunkCount(),
                repo.getIndexedAt(),
                repo.getErrorMessage()
        );
    }

    @Transactional
    public Repository requireOwned(UUID repoId, UUID userId) {

        return repoRepository
                .findByIdAndUserId(repoId, userId)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Repository not found: " + repoId
                        )
                );
    }
}

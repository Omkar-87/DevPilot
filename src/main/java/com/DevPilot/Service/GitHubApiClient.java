package com.DevPilot.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
public class GitHubApiClient {
    private static final String API_BASE = "https://api.github.com";
    private static final ParameterizedTypeReference<List<Map<String, Object>>> LIST_MAP =
            new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Map<String, Object>> MAP =
            new ParameterizedTypeReference<>() {};

    private final RestClient.Builder restClientBuilder;
    private final GithubLimiter rateLimiter;

    private RestClient client(String accessToken) {
        return restClientBuilder
                .baseUrl(API_BASE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .defaultHeader("X-GitHub-Api-Version", "2022-11-28")
                .defaultHeader(HttpHeaders.USER_AGENT, "devpilot")
                .build();
    }

    private <T> T execute(String operation, Supplier<T> request) {
        return rateLimiter.executeWithRetry(operation, request);
    }

    public List<Map<String, Object>> listUserRepos(String accessToken) {
        RestClient client = client(accessToken);
        List<Map<String, Object>> allRepos = new ArrayList<>();

        for (int page = 1; ; page++) {
            int currentPage = page;
            List<Map<String, Object>> pageRepos = execute("list user repositories",
                    () -> client.get()
                            .uri(uriBuilder -> uriBuilder
                                    .path("/user/repos")
                                    .queryParam("affiliation", "owner,collaborator,organization_member")
                                    .queryParam("sort", "updated")
                                    .queryParam("per_page", 100)
                                    .queryParam("page", currentPage)
                                    .build())
                            .retrieve()
                            .body(LIST_MAP));

            if (pageRepos == null || pageRepos.isEmpty()) {
                break;
            }
            allRepos.addAll(pageRepos);
            if (pageRepos.size() < 100) {
                break;
            }
        }
        return allRepos;
    }

    public Map<String, Object> getRepoTree(
            String accessToken, String owner, String repo, String commitSha
    ) {
        return execute("get repository tree at commit " + commitSha,
                () -> client(accessToken).get()
                        .uri("/repos/{owner}/{repo}/git/trees/{sha}?recursive=1",
                                owner, repo, commitSha)
                        .retrieve()
                        .body(MAP));
    }

    public Map<String, Object> getFileContent(
            String accessToken, String owner, String repo, String path, String commitSha
    ) {
        return execute("get file " + path + " at commit " + commitSha,
                () -> client(accessToken).get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/repos/{owner}/{repo}/contents/{path}")
                                .queryParam("ref", "{ref}")
                                .build(owner, repo, path, commitSha))
                        .retrieve()
                        .body(MAP));
    }

    public String getBranchHeadSha(String accessToken, String owner, String repo, String branch) {
        Map<String, Object> response = execute("get branch head for " + owner + "/" + repo,
                () -> client(accessToken).get()
                        .uri("/repos/{owner}/{repo}/branches/{branch}", owner, repo, branch)
                        .retrieve()
                        .body(MAP));

        if (response == null || !(response.get("commit") instanceof Map<?, ?> commit)) {
            throw new IllegalStateException("GitHub returned no commit for branch " + branch);
        }
        Object sha = commit.get("sha");
        if (sha == null || sha.toString().isBlank()) {
            throw new IllegalStateException("GitHub branch response is missing its commit SHA");
        }
        return sha.toString();
    }

    public Map<String, Object> compareCommits(
            String accessToken, String owner, String repo, String baseSha, String headSha
    ) {
        return execute("compare commits " + baseSha + "..." + headSha,
                () -> client(accessToken).get()
                        .uri("/repos/{owner}/{repo}/compare/{base}...{head}",
                                owner, repo, baseSha, headSha)
                        .retrieve()
                        .body(MAP));
    }
}

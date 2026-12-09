package com.DevPilot.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GitHubApiClient {
    private static final String API_BASE = "https://api.github.com";
    private static final ParameterizedTypeReference<List<Map<String, Object>>> LIST_MAP =
            new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Map<String, Object>> MAP =
            new ParameterizedTypeReference<>() {};

    private final RestClient.Builder restClientBuilder;

    private RestClient client(String accessToken) {
        return restClientBuilder
                .baseUrl(API_BASE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .defaultHeader("X-GitHub-Api-Version", "2022-11-28")
                .defaultHeader(HttpHeaders.USER_AGENT, "devpilot")
                .build();
    }

    public List<Map<String, Object>> listUserRepos(String accessToken) {
        RestClient client = client(accessToken);
        List<Map<String, Object>> allRepos = new ArrayList<>();

        for (int page = 1; ; page++) {
            int currentPage = page;
            List<Map<String, Object>> pageRepos = client.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/user/repos")
                            .queryParam("affiliation", "owner,collaborator,organization_member")
                            .queryParam("sort", "updated")
                            .queryParam("per_page", 100)
                            .queryParam("page", currentPage)
                            .build())
                    .retrieve()
                    .body(LIST_MAP);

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

    public Map<String, Object> getRepoTree(String accessToken, String owner, String repo, String ref) {
        Map<String, Object> commit = client(accessToken).get()
                .uri("/repos/{owner}/{repo}/git/commits/{sha}", owner, repo, ref)
                .retrieve()
                .body(MAP);
        if (commit == null || !(commit.get("tree") instanceof Map<?, ?> tree)) {
            throw new IllegalStateException("GitHub commit response is missing its tree.");
        }
        Object treeSha = tree.get("sha");
        if (!(treeSha instanceof String sha) || sha.isBlank()) {
            throw new IllegalStateException("GitHub commit response is missing its tree SHA.");
        }

        return client(accessToken).get()
                .uri("/repos/{owner}/{repo}/git/trees/{sha}?recursive=1", owner, repo, sha)
                .retrieve()
                .body(MAP);
    }

    public Map<String, Object> getFileContent(
            String accessToken, String owner, String repo, String path, String ref) {
        return client(accessToken).get()
                .uri("/repos/{owner}/{repo}/contents/{path}?ref={ref}", owner, repo, path, ref)
                .retrieve()
                .body(MAP);
    }
    public String getBranchHeadSha(String accessToken, String owner, String repo, String branch)
    {
        Map<String, Object> response = client(accessToken).get()
                .uri("/repos/{owner}/{repo}/branches/{branch}", owner, repo, branch)
                .retrieve()
                .body(MAP);
        if (response == null || !(response.get("commit") instanceof Map<?, ?> commit)) {
            throw new IllegalStateException("GitHub branch response is missing its commit.");
        }
        Object sha = commit.get("sha");
        if (!(sha instanceof String commitSha) || commitSha.isBlank()) {
            throw new IllegalStateException("GitHub branch response is missing its commit SHA.");
        }
        return commitSha;
    }
    public Map<String, Object> compareCommits(String accessToken, String owner, String repo, String baseSha, String headSha) {
        return client(accessToken).get()
                .uri("/repos/{owner}/{repo}/compare/{base}...{head}", owner, repo, baseSha, headSha)
                .retrieve()
                .body(MAP);
    }
}

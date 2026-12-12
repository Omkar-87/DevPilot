package com.DevPilot.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class GitHubApiClient {
    private static final String API_BASE = "https://api.github.com";
    private static final ParameterizedTypeReference<List<Map<String, Object>>> LIST_MAP =
            new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Map<String, Object>> MAP =
            new ParameterizedTypeReference<>() {};

    private final RestClient.Builder restClientBuilder;
    private final GithubLimiter githubLimiter;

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
            List<Map<String, Object>> pageRepos = githubLimiter.executeWithRateLimitRetry(() -> client.get()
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

    public Map<String, Object> getRepository(String accessToken, String owner, String repo) {
        return githubLimiter.executeWithRateLimitRetry(() -> client(accessToken).get()
                .uri("/repos/{owner}/{repo}", owner, repo)
                .retrieve()
                .body(MAP));
    }

    public Map<String, Object> getRepoTree(String accessToken, String owner, String repo, String ref) {
        Map<String, Object> commit = githubLimiter.executeWithRateLimitRetry(() -> client(accessToken).get()
                .uri("/repos/{owner}/{repo}/git/commits/{sha}", owner, repo, ref)
                .retrieve()
                .body(MAP));
        if (commit == null || !(commit.get("tree") instanceof Map<?, ?> tree)) {
            throw new IllegalStateException("GitHub commit response is missing its tree.");
        }
        Object treeSha = tree.get("sha");
        if (!(treeSha instanceof String sha) || sha.isBlank()) {
            throw new IllegalStateException("GitHub commit response is missing its tree SHA.");
        }

        Map<String, Object> recursiveTree = githubLimiter.executeWithRateLimitRetry(() -> client(accessToken).get()
                .uri("/repos/{owner}/{repo}/git/trees/{sha}?recursive=1", owner, repo, sha)
                .retrieve()
                .body(MAP));
        if (recursiveTree == null || !(recursiveTree.get("truncated") instanceof Boolean truncated)) {
            throw new IllegalStateException("GitHub recursive tree response is malformed.");
        }
        if (!truncated) {
            if (!(recursiveTree.get("tree") instanceof List<?>)) {
                throw new IllegalStateException("GitHub recursive tree response is missing its entries.");
            }
            return recursiveTree;
        }

        return getCompleteTree(accessToken, owner, repo, sha);
    }

    private Map<String, Object> getCompleteTree(String accessToken, String owner, String repo, String rootSha) {
        List<Map<String, Object>> entries = new ArrayList<>();
        Deque<TreeNode> pending = new ArrayDeque<>();
        Set<String> visitedTrees = new HashSet<>();
        pending.add(new TreeNode("", rootSha));

        while (!pending.isEmpty()) {
            TreeNode node = pending.removeFirst();
            if (!visitedTrees.add(node.path() + "\u0000" + node.sha())) {
                continue;
            }

            Map<String, Object> treeResponse = githubLimiter.executeWithRateLimitRetry(() -> client(accessToken).get()
                    .uri("/repos/{owner}/{repo}/git/trees/{sha}", owner, repo, node.sha())
                    .retrieve()
                    .body(MAP));
            if (treeResponse == null || !(treeResponse.get("truncated") instanceof Boolean truncated) || truncated) {
                throw new IllegalStateException("GitHub returned a truncated directory tree; the repository was not fully indexed.");
            }
            if (!(treeResponse.get("tree") instanceof List<?> children)) {
                throw new IllegalStateException("GitHub tree response is missing its entries.");
            }

            for (Object item : children) {
                if (!(item instanceof Map<?, ?> child)) {
                    throw new IllegalStateException("GitHub directory tree contains a malformed entry.");
                }
                Object type = child.get("type");
                Object childPath = child.get("path");
                Object childSha = child.get("sha");
                if (!(childPath instanceof String path) || path.isBlank() ||
                        !(childSha instanceof String objectSha) || objectSha.isBlank() ||
                        !(type instanceof String entryType)) {
                    throw new IllegalStateException("GitHub directory tree contains an incomplete entry.");
                }
                String fullPath = node.path().isEmpty() ? path : node.path() + "/" + path;
                if ("tree".equals(entryType)) {
                    pending.addLast(new TreeNode(fullPath, objectSha));
                } else if ("blob".equals(entryType)) {
                    if (!(child.get("size") instanceof Number)) {
                        throw new IllegalStateException("GitHub directory tree contains a blob without a size.");
                    }
                    Map<String, Object> entry = new java.util.HashMap<>();
                    child.forEach((key, value) -> entry.put(String.valueOf(key), value));
                    entry.put("path", fullPath);
                    entries.add(entry);
                } else if (!"commit".equals(entryType)) {
                    throw new IllegalStateException("GitHub directory tree contains an unknown entry type.");
                }
            }
        }

        return Map.of("tree", entries, "truncated", false);
    }

    private record TreeNode(String path, String sha) {}

    public Map<String, Object> getFileContent(
            String accessToken, String owner, String repo, String path, String ref) {
        return githubLimiter.executeWithRateLimitRetry(() -> client(accessToken).get()
                .uri("/repos/{owner}/{repo}/contents/{path}?ref={ref}", owner, repo, path, ref)
                .retrieve()
                .body(MAP));
    }
    public String getBranchHeadSha(String accessToken, String owner, String repo, String branch)
    {
        Map<String, Object> response = githubLimiter.executeWithRateLimitRetry(() -> client(accessToken).get()
                .uri("/repos/{owner}/{repo}/branches/{branch}", owner, repo, branch)
                .retrieve()
                .body(MAP));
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
        return githubLimiter.executeWithRateLimitRetry(() -> client(accessToken).get()
                .uri("/repos/{owner}/{repo}/compare/{base}...{head}", owner, repo, baseSha, headSha)
                .retrieve()
                .body(MAP));
    }
}

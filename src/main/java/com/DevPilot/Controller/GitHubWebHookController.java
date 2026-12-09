package com.DevPilot.Controller;

import com.DevPilot.Entity.Repository;
import com.DevPilot.IndexStatus;
import com.DevPilot.Repository.RepoRepository;
import com.DevPilot.Service.IndexingService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/webhooks")
@RequiredArgsConstructor
@Slf4j
public class GitHubWebHookController {

    private final RepoRepository repoRepository;
    private final IndexingService indexingService;
    private final ObjectMapper objectMapper;

    @Value("${app.github.webhook-secret:}")
    private String webhookSecret;

    @PostMapping("/github")
    public ResponseEntity<String> handle(
            @RequestHeader(value = "X-Hub-Signature-256", required = false) String signature,
            @RequestHeader(value = "X-GitHub-Event", required = false) String eventType,
            @RequestBody String rawBody
    ) {
        if (webhookSecret == null || webhookSecret.isBlank()) {
            log.error("GitHub webhook received but GITHUB_WEBHOOK_SECRET is not configured");
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body("GitHub webhook is not configured");
        }

        if (!isValidSignature(rawBody, signature)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid signature");
        }

        if (!"push".equals(eventType)) {
            return ResponseEntity.ok("Ignored event: " + eventType);
        }

        Map<String, Object> payload;
        try {
            payload = parseJson(rawBody);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid webhook payload");
        }

        Object repositoryValue = payload.get("repository");
        if (!(repositoryValue instanceof Map<?, ?> repoInfo)
                || repoInfo.get("full_name") == null
                || payload.get("ref") == null) {
            return ResponseEntity.badRequest()
                    .body("Missing repository or ref in webhook payload");
        }

        String ref = payload.get("ref").toString();
        String fullName = repoInfo.get("full_name").toString();
        List<Repository> matches = repoRepository.findByFullName(fullName);
        int triggered = 0;

        for (Repository repo : matches) {
            String expectedRef = "refs/heads/" + repo.getDefaultBranch();
            if (!expectedRef.equals(ref) || repo.getIndexStatus() == IndexStatus.INDEXING) {
                continue;
            }
            indexingService.startIndexing(repo.getId(), repo.getUserId());
            indexingService.doIndex(repo.getId(), repo.getUserId());
            triggered++;
        }

        return ResponseEntity.ok("Triggered re-index for " + triggered + " repo(s)");
    }

    private boolean isValidSignature(String body, String signatureHeader) {
        try {
            if (signatureHeader == null || !signatureHeader.startsWith("sha256=")) {
                return false;
            }

            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(
                    webhookSecret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            ));

            byte[] computed = mac.doFinal(body.getBytes(StandardCharsets.UTF_8));
            String computedHeader = "sha256=" + HexFormat.of().formatHex(computed);

            return MessageDigest.isEqual(
                    computedHeader.getBytes(StandardCharsets.UTF_8),
                    signatureHeader.getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            log.error("Webhook signature verification failed", e);
            return false;
        }
    }

    private Map<String, Object> parseJson(String body) {
        try {
            return objectMapper.readValue(body, new TypeReference<>() {});
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid webhook payload", e);
        }
    }
}

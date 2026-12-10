package com.DevPilot.Service;

import org.springframework.http.HttpHeaders;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientResponseException;

import java.util.Locale;
import java.util.function.Supplier;

@Component
public class GithubLimiter {
    @Value("${app.github.rate-limit-delay-ms:50}")
    private long delayMs;

    @Value("${app.github.rate-limit-max-retries:5}")
    private int maxRetries;

    @Value("${app.github.rate-limit-backoff-ms:1000}")
    private long backoffMs;

    @Value("${app.github.rate-limit-max-wait-ms:3600000}")
    private long maxWaitMs;

    public <T> T executeWithRateLimitRetry(Supplier<T> request) {
        for (int attempt = 0; ; attempt++) {
            try {
                return request.get();
            } catch (RestClientResponseException exception) {
                if (!isRateLimitResponse(exception) || attempt >= maxRetries) {
                    throw exception;
                }

                long waitMs = retryDelayMs(exception, attempt);
                try {
                    Thread.sleep(waitMs);
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException("Interrupted while waiting to retry the GitHub API request.", interrupted);
                }
            }
        }
    }


    private boolean isRateLimitResponse(RestClientResponseException exception) {
        int status = exception.getStatusCode().value();

        if (status == 429) {
            return true;
        }

        if (status != 403) {
            return false;
        }

        HttpHeaders headers = exception.getResponseHeaders();
        String body = exception.getResponseBodyAsString()
                .toLowerCase(Locale.ROOT);

        if (headers != null) {
            String remaining = headers.getFirst("X-RateLimit-Remaining");
            String retryAfter = headers.getFirst(HttpHeaders.RETRY_AFTER);

            if ("0".equals(remaining) || retryAfter != null) {
                return true;
            }
        }

        return body.contains("rate limit");
    }


    private long retryDelayMs(RestClientResponseException exception, int attempt) {
        HttpHeaders headers = exception.getResponseHeaders();
        if (headers != null) {
            String retryAfter = headers.getFirst(HttpHeaders.RETRY_AFTER);
            if (retryAfter != null) {
                try {
                    return boundedWait(Math.multiplyExact(Long.parseLong(retryAfter.trim()), 1000L));
                } catch (NumberFormatException | ArithmeticException ignored) {
                    // Fall back to GitHub's reset timestamp or exponential backoff.
                }
            }

            String resetAt = headers.getFirst("X-RateLimit-Reset");
            if (resetAt != null) {
                try {
                    long resetMillis = Math.multiplyExact(Long.parseLong(resetAt.trim()), 1000L);
                    return boundedWait(Math.max(1L, resetMillis - System.currentTimeMillis()));
                } catch (NumberFormatException | ArithmeticException ignored) {
                    // Fall back to exponential backoff for malformed rate-limit headers.
                }
            }
        }

        String body = exception.getResponseBodyAsString().toLowerCase(Locale.ROOT);
        long wait = body.contains("secondary rate limit") ? 60_000L : backoffMs;
        if (!body.contains("secondary rate limit")) {
            int shift = Math.min(attempt, 20);
            wait = backoffMs > (Long.MAX_VALUE >> shift) ? Long.MAX_VALUE : backoffMs << shift;
        }
        return boundedWait(Math.max(1L, wait));
    }

    private long boundedWait(long waitMs) {
        return Math.min(Math.max(1L, maxWaitMs), Math.max(1L, waitMs));
    }

    public void pause() {
        if (delayMs <= 0) {
            return;
        }
        try {
            Thread.sleep(delayMs);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

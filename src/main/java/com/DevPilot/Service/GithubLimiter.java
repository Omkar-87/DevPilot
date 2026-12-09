package com.DevPilot.Service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientResponseException;

import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.function.Supplier;

@Component
@Slf4j
public class GithubLimiter {
    @Value("${app.github.rate-limit-delay-ms:50}")
    private long delayMs;

    @Value("${app.github.max-rate-limit-wait-ms:30000}")
    private long maxRateLimitWaitMs;

    @Value("${app.github.max-retries:4}")
    private int configuredMaxRetries;

    public void pause() {
        if (delayMs > 0) {
            sleep(delayMs, "GitHub request pacing");
        }
    }

    public <T> T executeWithRetry(String operation, Supplier<T> request) {
        int maxAttempts = Math.max(1, configuredMaxRetries);
        RuntimeException lastFailure = null;

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return request.get();
            } catch (RestClientResponseException e) {
                lastFailure = e;
                boolean rateLimited = isRateLimited(e);
                boolean temporary = rateLimited || e.getStatusCode().is5xxServerError()
                        || e.getStatusCode().value() == 408;
                if (!temporary || attempt == maxAttempts) {
                    break;
                }

                long waitMs = retryDelayMs(e, attempt);
                if (rateLimited && waitMs > maxRateLimitWaitMs) {
                    String resetAt = resetInstant(e)
                            .map(Instant::toString)
                            .orElse("later");
                    throw new IllegalStateException(
                            "GitHub rate limit reached during " + operation
                                    + "; retry after " + resetAt,
                            e
                    );
                }
                log.warn("GitHub request {} failed (attempt {}/{}); retrying in {} ms",
                        operation, attempt, maxAttempts, waitMs);
                sleep(waitMs, operation);
            } catch (ResourceAccessException e) {
                lastFailure = e;
                if (attempt == maxAttempts) {
                    break;
                }
                long waitMs = exponentialBackoff(attempt);
                log.warn("GitHub request {} had a transport error (attempt {}/{}); retrying in {} ms",
                        operation, attempt, maxAttempts, waitMs);
                sleep(waitMs, operation);
            }
        }

        throw new IllegalStateException(
                "GitHub request " + operation + " failed after " + maxAttempts
                        + " attempt(s): " + failureSummary(lastFailure),
                lastFailure
        );
    }

    private boolean isRateLimited(RestClientResponseException e) {
        HttpHeaders headers = e.getResponseHeaders();
        int status = e.getStatusCode().value();
        String remaining = headers == null ? null : headers.getFirst("X-RateLimit-Remaining");
        String retryAfter = headers == null ? null : headers.getFirst("Retry-After");
        String body = e.getResponseBodyAsString().toLowerCase();

        return status == 429
                || "0".equals(remaining)
                || retryAfter != null
                || (status == 403 && (body.contains("rate limit") || body.contains("secondary rate")));
    }

    private long retryDelayMs(RestClientResponseException e, int attempt) {
        HttpHeaders headers = e.getResponseHeaders();
        if (headers != null) {
            String retryAfter = headers.getFirst("Retry-After");
            long retryAfterDelay = parseRetryAfter(retryAfter);
            if (retryAfterDelay >= 0) {
                return retryAfterDelay;
            }
        }

        var resetAt = resetInstant(e);
        if (isPrimaryRateLimit(e) && resetAt.isPresent()) {
            return Math.max(0, resetAt.get().toEpochMilli() - System.currentTimeMillis() + 1000);
        }
        return exponentialBackoff(attempt);
    }

    private boolean isPrimaryRateLimit(RestClientResponseException e) {
        HttpHeaders headers = e.getResponseHeaders();
        return headers != null && "0".equals(headers.getFirst("X-RateLimit-Remaining"));
    }

    private java.util.Optional<Instant> resetInstant(RestClientResponseException e) {
        HttpHeaders headers = e.getResponseHeaders();
        if (headers == null) {
            return java.util.Optional.empty();
        }
        try {
            String reset = headers.getFirst("X-RateLimit-Reset");
            return reset == null ? java.util.Optional.empty()
                    : java.util.Optional.of(Instant.ofEpochSecond(Long.parseLong(reset)));
        } catch (RuntimeException ignored) {
            return java.util.Optional.empty();
        }
    }

    private long parseRetryAfter(String value) {
        if (value == null || value.isBlank()) {
            return -1;
        }
        try {
            return Math.max(0, Long.parseLong(value.trim()) * 1000);
        } catch (NumberFormatException ignored) {
            try {
                return Math.max(0, ZonedDateTime.parse(value, DateTimeFormatter.RFC_1123_DATE_TIME)
                        .toInstant().toEpochMilli() - System.currentTimeMillis());
            } catch (RuntimeException invalidDate) {
                return -1;
            }
        }
    }

    private long exponentialBackoff(int attempt) {
        return Math.min(8000L, 500L << Math.min(attempt - 1, 4));
    }

    private void sleep(long durationMs, String operation) {
        if (durationMs <= 0) {
            return;
        }
        try {
            Thread.sleep(durationMs);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while waiting to retry " + operation, e);
        }
    }

    private String failureSummary(RuntimeException failure) {
        if (failure instanceof RestClientResponseException responseException) {
            return "HTTP " + responseException.getStatusCode().value()
                    + " " + responseException.getStatusText();
        }
        return failure == null ? "unknown error" : failure.getMessage();
    }
}

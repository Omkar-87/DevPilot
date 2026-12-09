package com.DevPilot.DTO;

import com.DevPilot.IndexStatus;

import java.time.Instant;
import java.util.UUID;

public record RepositoryResponse(
        UUID id,
        Long ghRepoId,
        String owner,
        String name,
        String fullName,
        boolean isPrivate,
        String defaultBranch,
        String language,
        String htmlUrl,
        String description,
        IndexStatus indexStatus,
        Instant indexedAt,
        Integer chunkCount,
        Integer filesTotal,
        Integer filesProcessed,
        String errorMessage,
        Integer indexingFilesTotal,
        Integer indexingFilesProcessed
) {}




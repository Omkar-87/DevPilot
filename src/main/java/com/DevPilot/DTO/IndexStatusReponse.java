package com.DevPilot.DTO;

import com.DevPilot.IndexStatus;

import java.time.Instant;
import java.util.UUID;

public record IndexStatusReponse(
        UUID repositoryId,
        IndexStatus indexStatus,
        Integer filesTotal,
        Integer filesProcessed,
        Integer chunkCount,
        Instant indexedAt,
        String errorMessage,
        Integer indexingFilesTotal,
        Integer indexingFilesProcessed
) {}



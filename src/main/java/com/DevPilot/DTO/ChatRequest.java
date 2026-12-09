package com.DevPilot.DTO;

import org.jetbrains.annotations.NotNull;

import java.util.UUID;

public record ChatRequest(
        @NotNull UUID repositoryId,
        String question
) {
}

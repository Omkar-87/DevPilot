package com.DevPilot.DTO;



import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;


public record ChatRequest(
        @NotNull UUID repositoryId,
       @NotBlank String question
) {
}

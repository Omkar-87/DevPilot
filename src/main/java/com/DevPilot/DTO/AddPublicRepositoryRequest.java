package com.DevPilot.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddPublicRepositoryRequest(
        @NotBlank @Size(max = 500) String url
) {}

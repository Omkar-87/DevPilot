package com.DevPilot.DTO;

import java.util.List;

public record ChatResponse(
        String answer,
        List<ChatSource> sources
) {
}

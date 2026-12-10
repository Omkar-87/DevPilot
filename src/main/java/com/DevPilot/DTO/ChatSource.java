package com.DevPilot.DTO;

public record ChatSource(
        String filePath,
        int startLine,
        int endLine,
        String language,
        String url
) {
}

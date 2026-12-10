package com.DevPilot.DTO;

public record ChatSource(
        String filePath,
        String startLine,
        String endLine
) {
}

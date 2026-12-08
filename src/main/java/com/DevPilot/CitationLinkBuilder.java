package com.DevPilot;

public class CitationLinkBuilder {

    private CitationLinkBuilder() {}

    public static String buildPermalink(
            String owner,
            String repoName,
            String commitSha,
            String filePath,
            Integer lineStart,
            Integer lineEnd
    ) {
        String base = String.format("https://github.com/%s/%s/blob/%s/%s", owner, repoName, commitSha, filePath);
        if (lineStart == null) {
            return base;
        }
        if (lineEnd == null || lineEnd.equals(lineStart)) {
            return base + "#L" + lineStart;
        }
        return base + "#L" + lineStart + "-L" + lineEnd;
    }
}


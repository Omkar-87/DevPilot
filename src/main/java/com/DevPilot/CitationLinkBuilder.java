package com.DevPilot;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.stream.Collectors;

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
        String base = String.format("https://github.com/%s/%s/blob/%s/%s",
                encodeSegment(owner), encodeSegment(repoName), encodePath(commitSha), encodePath(filePath));
        if (lineStart == null) {
            return base;
        }
        if (lineEnd == null || lineEnd.equals(lineStart)) {
            return base + "#L" + lineStart;
        }
        return base + "#L" + lineStart + "-L" + lineEnd;
    }

    private static String encodePath(String path) {
        return Arrays.stream(path.split("/", -1))
                .map(CitationLinkBuilder::encodeSegment)
                .collect(Collectors.joining("/"));
    }

    private static String encodeSegment(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }
}


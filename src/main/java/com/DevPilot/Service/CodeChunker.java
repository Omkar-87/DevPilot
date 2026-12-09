package com.DevPilot.Service;

import org.springframework.ai.document.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class CodeChunker {

    private static final Set<String> BRACE_LANGUAGES = Set.of(
            "java", "kt", "kts", "scala",
            "ts", "tsx", "js", "jsx", "mjs", "cjs",
            "go", "rs", "cs", "cpp", "c", "h", "hpp", "php"
    );
    private static final Pattern BLANK_LINE_SEPARATOR =
            Pattern.compile("\\R[\\t \\f]*\\R(?:[\\t \\f]*\\R)*");

    private final CodeFileFilter fileFilter;
    private final int chunkSizeTokens;

    public CodeChunker(
            CodeFileFilter codeFileFilter,
            @Value("${app.indexing.chunk-size:800}") int chunkSizeTokens
    ) {
        this.fileFilter = codeFileFilter;
        this.chunkSizeTokens = chunkSizeTokens;
    }

    public List<Document> chunkFile(UUID repoId, String filePath, String content, String commitSha) {
        if (content == null || content.isBlank()) {
            return List.of();
        }

        String language = fileFilter.detectLanguage(filePath);
        List<Span> rawBlocks = BRACE_LANGUAGES.contains(language)
                ? splitByBraceBlocks(content)
                : splitByBlankLines(content);
        List<Span> chunks = mergeSmallAndSplitLarge(content, rawBlocks);

        List<Document> result = new ArrayList<>();
        int chunkIndex = 0;
        for (Span span : chunks) {
            String chunkText = content.substring(span.start(), span.end());
            if (chunkText.isBlank()) {
                continue;
            }

            int startLine = lineAt(content, span.start());
            int endLine = lineAt(content, span.end() - 1);

            Map<String, Object> metadata = new HashMap<>();
            metadata.put(RagSettings.METADATA_REPO_ID, repoId.toString());
            metadata.put(RagSettings.METADATA_FILE_PATH, filePath);
            metadata.put(RagSettings.METADATA_LANGUAGE, language);
            metadata.put(RagSettings.METADATA_CHUNK_INDEX, chunkIndex++);
            metadata.put(RagSettings.METADATA_COMMIT_SHA, commitSha);
            metadata.put(RagSettings.METADATA_LINE_START, startLine);
            metadata.put(RagSettings.METADATA_LINE_END, endLine);
            result.add(new Document(chunkText, metadata));
        }
        return result;
    }

    private List<Span> mergeSmallAndSplitLarge(String content, List<Span> rawBlocks) {
        int maxChars = Math.max(chunkSizeTokens, 1) * 4;
        List<Span> result = new ArrayList<>();
        int bufferStart = -1;
        int bufferEnd = -1;

        for (Span block : rawBlocks) {
            int blockLength = block.end() - block.start();
            if (blockLength > maxChars) {
                if (bufferStart >= 0) {
                    result.add(new Span(bufferStart, bufferEnd));
                    bufferStart = -1;
                }
                result.addAll(splitOversizedBlock(content, block, maxChars));
                continue;
            }

            if (bufferStart < 0) {
                bufferStart = block.start();
                bufferEnd = block.end();
            } else if (block.end() - bufferStart <= maxChars) {
                // Spans include their original separators, so extending the end keeps them intact.
                bufferEnd = block.end();
            } else {
                result.add(new Span(bufferStart, bufferEnd));
                bufferStart = block.start();
                bufferEnd = block.end();
            }
        }

        if (bufferStart >= 0) {
            result.add(new Span(bufferStart, bufferEnd));
        }
        return result;
    }

    private List<Span> splitOversizedBlock(String content, Span block, int maxChars) {
        List<Span> result = new ArrayList<>();
        int start = block.start();
        while (start < block.end()) {
            int end = Math.min(start + maxChars, block.end());
            if (end < block.end()) {
                int newline = content.lastIndexOf('\n', end - 1);
                int minimumUsefulLength = Math.max(1, maxChars / 2);
                if (newline >= start + minimumUsefulLength) {
                    end = newline + 1;
                }
            }
            result.add(new Span(start, end));
            start = end;
        }
        return result;
    }

    private List<Span> splitByBlankLines(String content) {
        List<Span> blocks = new ArrayList<>();
        Matcher matcher = BLANK_LINE_SEPARATOR.matcher(content);
        int start = 0;
        while (matcher.find()) {
            // Keep separators with the preceding block; all spans remain exact source slices.
            blocks.add(new Span(start, matcher.end()));
            start = matcher.end();
        }
        if (start < content.length()) {
            blocks.add(new Span(start, content.length()));
        }
        return blocks.isEmpty() ? List.of(new Span(0, content.length())) : blocks;
    }

    private List<Span> splitByBraceBlocks(String content) {
        List<Span> blocks = new ArrayList<>();
        int depth = 0;
        int blockStart = 0;

        for (int i = 0; i < content.length(); i++) {
            char c = content.charAt(i);
            if (c == '{') {
                depth++;
            } else if (c == '}' && depth > 0) {
                depth--;
                if (depth == 0) {
                    blocks.add(new Span(blockStart, i + 1));
                    blockStart = i + 1;
                }
            }
        }

        if (blockStart < content.length()) {
            blocks.add(new Span(blockStart, content.length()));
        }
        return blocks.isEmpty() ? List.of(new Span(0, content.length())) : blocks;
    }

    private int lineAt(String content, int offset) {
        int line = 1;
        for (int i = 0; i < offset && i < content.length(); i++) {
            if (content.charAt(i) == '\n') {
                line++;
            }
        }
        return line;
    }

    private record Span(int start, int end) {}
}

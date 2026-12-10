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

    private static final Pattern BLANK_LINE_SEPARATOR = Pattern.compile("\\R[ \\t]*\\R");

    private final CodeFileFilter fileFilter;
    private final int chunkSizeTokens;

    public CodeChunker(CodeFileFilter codeFileFilter, @Value("${app.indexing.chunk-size:800}") int chunkSizeTokens) {
        this.fileFilter = codeFileFilter;
        this.chunkSizeTokens = chunkSizeTokens;
    }

    public List<Document> chunkFile(
            UUID repoId, String filePath, String content, String commitSha, UUID indexGeneration) {
        if (content == null || content.isBlank()) {
            return List.of();
        }

        String language = fileFilter.detectLanguage(filePath);
        List<SourceRange> rawBlocks = BRACE_LANGUAGES.contains(language)
                ? splitByBraceBlocks(content) : splitByBlankLines(content);
        List<SourceRange> blocks = mergeSmallAndSplitLarge(content, rawBlocks);

        List<Document> result = new ArrayList<>();
        int chunkIndex = 0;
        int sourceOffset = 0;
        int currentLine = 1;
        for (SourceRange range : blocks) {
            String blockText = content.substring(range.start(), range.end());
            currentLine += countNewlines(content, sourceOffset, range.start());
            int startLine = currentLine;
            currentLine += countNewlines(content, range.start(), range.end());
            int endLine = currentLine;
            if (content.charAt(range.end() - 1) == '\n') {
                endLine = Math.max(startLine, endLine - 1);
            }
            sourceOffset = range.end();

            Map<String, Object> metadata = new HashMap<>();
            metadata.put(RagSettings.METADATA_REPO_ID, repoId.toString());
            metadata.put(RagSettings.METADATA_INDEX_GENERATION, indexGeneration.toString());
            metadata.put(RagSettings.METADATA_FILE_PATH, filePath);
            metadata.put(RagSettings.METADATA_LANGUAGE, language);
            metadata.put(RagSettings.METADATA_CHUNK_INDEX, chunkIndex++);
            metadata.put(RagSettings.METADATA_COMMIT_SHA, commitSha);
            metadata.put(RagSettings.METADATA_LINE_START, startLine);
            metadata.put(RagSettings.METADATA_LINE_END, endLine);
            result.add(new Document(blockText, metadata));
        }
        return result;
    }

    private int countNewlines(String content, int startInclusive, int endExclusive) {
        int count = 0;
        for (int i = startInclusive; i < endExclusive; i++) {
            if (content.charAt(i) == '\n') count++;
        }
        return count;
    }

    private List<SourceRange> mergeSmallAndSplitLarge(String content, List<SourceRange> rawBlocks) {
        int maxCharSize = Math.max(1, chunkSizeTokens * 4);
        List<SourceRange> result = new ArrayList<>();
        int bufferStart = -1;
        int bufferEnd = -1;

        for (SourceRange block : rawBlocks) {
            if (content.substring(block.start(), block.end()).isBlank()) continue;

            if (block.end() - block.start() > maxCharSize) {
                if (bufferStart >= 0) {
                    result.add(new SourceRange(bufferStart, bufferEnd));
                    bufferStart = -1;
                }
                result.addAll(splitOversizedRange(content, block, maxCharSize));
                continue;
            }

            if (bufferStart < 0) {
                bufferStart = block.start();
                bufferEnd = block.end();
            } else if (block.end() - bufferStart > maxCharSize) {
                result.add(new SourceRange(bufferStart, bufferEnd));
                bufferStart = block.start();
                bufferEnd = block.end();
            } else {
                bufferEnd = block.end();
            }
        }

        if (bufferStart >= 0) result.add(new SourceRange(bufferStart, bufferEnd));
        return result;
    }

    private List<SourceRange> splitOversizedRange(String content, SourceRange range, int maxCharSize) {
        List<SourceRange> result = new ArrayList<>();
        int start = range.start();
        while (start < range.end()) {
            int end = Math.min(start + maxCharSize, range.end());
            if (end < range.end()) {
                int newline = content.lastIndexOf('\n', end - 1);
                if (newline >= start) end = newline + 1;
                if (end < range.end() && end > start &&
                        Character.isHighSurrogate(content.charAt(end - 1)) &&
                        Character.isLowSurrogate(content.charAt(end))) {
                    end--;
                }
            }
            if (end <= start) end = Math.min(start + maxCharSize, range.end());
            result.add(new SourceRange(start, end));
            start = end;
        }
        return result;
    }

    private List<SourceRange> splitByBlankLines(String content) {
        List<SourceRange> blocks = new ArrayList<>();
        Matcher matcher = BLANK_LINE_SEPARATOR.matcher(content);
        int start = 0;
        while (matcher.find()) {
            blocks.add(new SourceRange(start, matcher.end()));
            start = matcher.end();
        }
        if (start < content.length()) blocks.add(new SourceRange(start, content.length()));
        return blocks;
    }

    private List<SourceRange> splitByBraceBlocks(String content) {
        List<SourceRange> blocks = new ArrayList<>();
        int depth = 0;
        int blockStart = 0;
        for (int i = 0; i < content.length(); i++) {
            char c = content.charAt(i);
            if (c == '{') {
                depth++;
            } else if (c == '}') {
                depth--;
                if (depth == 0) {
                    int end = i + 1;
                    blocks.add(new SourceRange(blockStart, end));
                    blockStart = end;
                }
            }
        }
        if (blockStart < content.length()) blocks.add(new SourceRange(blockStart, content.length()));
        return blocks;
    }

    private record SourceRange(int start, int end) {}
}

package com.DevPilot.Service;

import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class CodeChunker {

    private static final Set<String> BRACE_LANGUAGES = Set.of(
            "java", "kt", "kts", "scala",
            "ts", "tsx", "js", "jsx", "mjs", "cjs",
            "go", "rs", "cs", "cpp", "c", "h", "hpp", "php"
    );

    private final CodeFileFilter fileFilter;
    private final TokenTextSplitter fallbackSplitter;
    private final int chunkSizeTokens;

    public CodeChunker(CodeFileFilter codeFileFilter, @Value("${app.indexing.chunk-size:800}") int chunkSizeTokens) {
        this.fileFilter = codeFileFilter;
        this.chunkSizeTokens = chunkSizeTokens;
        this.fallbackSplitter = TokenTextSplitter.builder()
                .withChunkSize(chunkSizeTokens)
                .withMinChunkSizeChars(100)
                .withMinChunkLengthToEmbed(20)
                .withMaxNumChunks(400)
                .withKeepSeparator(true)
                .build();
    }

    public List<Document> chunkFile(UUID repoId, String filePath, String content, String commitSha) {
        if (content == null || content.isBlank()) {
            return List.of();
        }

        String language = fileFilter.detectLanguage(filePath);
        List<String> rawBlocks = BRACE_LANGUAGES.contains(language)
                ? splitByBraceblocks(content) : splitByBlankLines(content);

        List<String> blocks = mergeSmallAndSplitLarge(rawBlocks);

        List<Document> result = new ArrayList<>();
        int searchFrom = 0;
        int chunkIndex = 0;

        for (String blockText : blocks) {
            if (blockText.isBlank()) {
                continue;
            }

            int idx = content.indexOf(blockText, searchFrom);
            if (idx < 0) {
                idx = searchFrom;
            }

            int startLine = countLines(content, idx) + 1;
            int endLine = startLine + countLines(blockText, blockText.length());
            if (blockText.endsWith("\n")) {
                endLine--;
            }
            searchFrom = idx + blockText.length();

            Map<String, Object> metadata = new HashMap<>();
            metadata.put(RagSettings.METADATA_REPO_ID, repoId.toString());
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

    private int countLines(String content, int idx) {
        int count = 0;
        for (int i = 0; i < idx; i++) {
            if (content.charAt(i) == '\n') {
                count++;
            }
        }
        return count;
    }

    private List<String> mergeSmallAndSplitLarge(List<String> rawBlocks) {
        int maxCharSize = chunkSizeTokens * 4;
        List<String> result = new ArrayList<>();
        StringBuilder buffer = new StringBuilder();

        for (String eachRawBlock : rawBlocks) {
            if (eachRawBlock == null || eachRawBlock.isBlank()) {
                continue;
            }

            if (eachRawBlock.length() > maxCharSize) {
                if (buffer.length() > 0) {
                    result.add(buffer.toString());
                    buffer.setLength(0);
                }
                result.addAll(splitOverSizedBlock(eachRawBlock));
                continue;
            }

            if (eachRawBlock.length() + buffer.length() > maxCharSize) {
                if (buffer.length() > 0) {
                    result.add(buffer.toString());
                    buffer.setLength(0);
                }
            }

            buffer.append(eachRawBlock);
        }

        if (buffer.length() > 0) {
            result.add(buffer.toString());
        }

        return result;
    }

    private Collection<String> splitOverSizedBlock(String eachRawBlock) {
        List<Document> subChunks = fallbackSplitter.apply(List.of(new Document(eachRawBlock)));
        return subChunks.stream().map(Document::getText).toList();
    }

    private List<String> splitByBlankLines(String content) {
        List<String> blocks = new ArrayList<>();
        Matcher matcher = Pattern.compile("\\R[ \\t]*\\R").matcher(content);
        int start = 0;
        while (matcher.find()) {
            blocks.add(content.substring(start, matcher.end()));
            start = matcher.end();
        }
        if (start < content.length()) {
            blocks.add(content.substring(start));
        }
        return blocks;
    }

    private List<String> splitByBraceblocks(String content) {
        List<String> blocks = new ArrayList<>();
        int index = 0;
        int blockStart = 0;

        for (int i = 0; i < content.length(); i++) {
            char c = content.charAt(i);

            if (c == '{') {
                index++;
            } else if (c == '}') {
                index--;

                if (index == 0) {
                    int end = i + 1;
                    blocks.add(content.substring(blockStart, end));
                    blockStart = end;
                }
            }
        }

        if (blockStart < content.length()) {
            blocks.add(content.substring(blockStart));
        }

        return blocks;
    }
}

package com.DevPilot.Service;

import org.junit.jupiter.api.Test;
import org.springframework.ai.document.Document;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class CodeChunkerTest {

    @Test
    void preservesEverySourceCharacterAndAccurateOffsetsForRepeatedBlocks() {
        String source = "same = 1;\n\n".repeat(10);
        CodeChunker chunker = new CodeChunker(new CodeFileFilter(), 8);

        List<Document> chunks = chunker.chunkFile(
                UUID.randomUUID(), "notes.md", source, "commit"
        );

        assertFalse(chunks.isEmpty());
        assertEquals(source, chunks.stream()
                .map(Document::getText)
                .collect(Collectors.joining()));

        int offset = 0;
        for (Document chunk : chunks) {
            int end = offset + chunk.getText().length();
            assertEquals(lineAt(source, offset),
                    Integer.parseInt(chunk.getMetadata().get(RagSettings.METADATA_LINE_START).toString()));
            assertEquals(lineAt(source, end - 1),
                    Integer.parseInt(chunk.getMetadata().get(RagSettings.METADATA_LINE_END).toString()));
            offset = end;
        }
        assertEquals(source.length(), offset);
    }

    @Test
    void keepsBraceLanguageWhitespaceAndTrailingNewline() {
        String source = "class X {\n  void a() { }\n\n  void b() { }\n}\n";
        CodeChunker chunker = new CodeChunker(new CodeFileFilter(), 100);

        List<Document> chunks = chunker.chunkFile(
                UUID.randomUUID(), "Example.java", source, "commit"
        );

        assertEquals(source, chunks.stream()
                .map(Document::getText)
                .collect(Collectors.joining()));
        assertEquals("1", chunks.getFirst().getMetadata()
                .get(RagSettings.METADATA_LINE_START).toString());
        assertEquals(Integer.toString(lineAt(source, source.length() - 1)),
                chunks.getLast().getMetadata()
                        .get(RagSettings.METADATA_LINE_END).toString());
    }

    private int lineAt(String source, int offset) {
        int line = 1;
        for (int i = 0; i < offset; i++) {
            if (source.charAt(i) == '\n') {
                line++;
            }
        }
        return line;
    }
}

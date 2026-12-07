package com.DevPilot.Service;


import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.swing.text.Document;
import java.util.List;
import java.util.Set;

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

    public CodeChunker(CodeFileFilter codeFileFilter,TokenTextSplitter fallbackSplitter,@Value("${app.indexing.chunk-size:800}") int chunkSizeTokens) {
        this.fileFilter = codeFileFilter;
        this.chunkSizeTokens = chunkSizeTokens;
        this.fallbackSplitter = fallbackSplitter.builder().withChunkSize(chunkSizeTokens).withMinChunkSizeChars(100).withMinChunkLengthToEmbed(20).withMaxNumChunks(400).withKeepSeparator(true).build();

        public List<Document> chunkFile(UUID repoId,String filePathb )
        {

        }
}


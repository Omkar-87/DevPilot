package com.DevPilot.Service;

public class RagSettings {

    public static final String METADATA_REPO_ID = "repositoryId";
    public static final String METADATA_INDEX_GENERATION = "indexGeneration";
    public static final String METADATA_FILE_PATH = "filePath";
    public static final String METADATA_LANGUAGE = "language";
    public static final String METADATA_CHUNK_INDEX = "chunkIndex";

    public static final int TOP_K_CHUNKS = 8;
    public static final long STREAM_TIMEOUT_MS = 180_000L;
    public static final String METADATA_COMMIT_SHA ="commitSha" ;
    public static final String METADATA_LINE_START = "lineStart";
    public static final String METADATA_LINE_END = "lineEnd";

    private RagSettings() {}
}

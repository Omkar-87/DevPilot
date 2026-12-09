package com.DevPilot.Service;

import org.springframework.stereotype.Component;

import java.util.Set;
@Component
public class CodeFileFilter {
    private static final Set<String> SKIP_DIR_PARTS = Set.of(
            "node_modules", ".git", "dist", "build", "target", ".next",
            ".idea", ".vscode", "coverage", "out", ".gradle", "__pycache__",
            ".venv", "venv", "vendor"
    );

    private static final Set<String> SKIP_FILE_NAMES = Set.of(
            "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
            "composer.lock", "cargo.lock", "poetry.lock", "gemfile.lock"
    );

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "java", "kt", "kts", "scala",
            "ts", "tsx", "js", "jsx", "mjs", "cjs",
            "py", "go", "rs", "rb", "php", "cs", "cpp", "c", "h", "hpp",
            "sql", "yml", "yaml", "json", "xml", "properties", "toml",
            "md", "sh", "bash", "css", "scss", "html"
    );

    public boolean isEligible(String path, long sizeBytes, long maxFileBytes) {
        if (sizeBytes <= 0 || sizeBytes > maxFileBytes) {
            return false;
        }
        return isPathEligible(path);
    }


    public boolean isPathEligible(String path) {
        if (path == null || path.isBlank()) {
            return false;
        }

        String normalized = path.replace('\\', '/');
        String[] parts = normalized.split("/");
        for (int i = 0; i < parts.length - 1; i++) {
            if (SKIP_DIR_PARTS.contains(parts[i])) {
                return false;
            }
        }

        String fileName = parts[parts.length - 1];
        String lowerName = fileName.toLowerCase();
        if (SKIP_FILE_NAMES.contains(lowerName)) {
            return false;
        }

        if (lowerName.equals("dockerfile") || lowerName.equals("makefile")) {
            return true;
        }

        int dotIdx = lowerName.lastIndexOf('.');
        if (dotIdx < 0 || dotIdx == lowerName.length() - 1) {
            return false;
        }

        String ext = lowerName.substring(dotIdx + 1);
        return ALLOWED_EXTENSIONS.contains(ext);
    }

    public String detectLanguage(String path) {
        if (path == null || path.isBlank()) {
            return "text";
        }
        String normalized = path.replace('\\', '/');
        String fileName = normalized.substring(normalized.lastIndexOf('/') + 1);
        String lowerName = fileName.toLowerCase();

        if (lowerName.equals("dockerfile")) {
            return "dockerfile";
        }
        if (lowerName.equals("makefile")) {
            return "makefile";
        }

        int dotIdx = lowerName.lastIndexOf('.');
        if (dotIdx < 0 || dotIdx == lowerName.length() - 1) {
            return "text";
        }
        return lowerName.substring(dotIdx + 1);
    }
}

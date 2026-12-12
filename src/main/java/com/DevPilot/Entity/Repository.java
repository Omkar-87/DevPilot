package com.DevPilot.Entity;

import com.DevPilot.IndexStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "repositories",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_repositories_user_gh_repo", columnNames = {"user_id", "gh_repo_id"})
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Repository {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "gh_repo_id", nullable = false)
    private Long ghRepoId;

    @Column(nullable = false, length = 150)
    private String owner;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "full_name", nullable = false, length = 350)
    private String fullName;

    @Column(name = "is_private", nullable = false)
    private boolean isPrivate;

    @Column(name = "external_public", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean externalPublic = false;

    @Column(name = "default_branch", nullable = false, length = 150)
    private String defaultBranch;

    @Column(length = 100)
    private String language;

    @Column(name = "html_url", nullable = false, length = 500)
    private String htmlUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "index_status", nullable = false, length = 30)
    @Builder.Default
    private IndexStatus indexStatus = IndexStatus.PENDING;

    @Column(name = "indexed_at")
    private Instant indexedAt;

    @Column(name = "chunk_count", nullable = false)
    @Builder.Default
    private Integer chunkCount = 0;

    @Column(name = "files_total", nullable = false)
    @Builder.Default
    private Integer filesTotal = 0;

    @Column(name = "files_processed", nullable = false)
    @Builder.Default
    private Integer filesProcessed = 0;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "last_indexed_commit_sha")
    private String lastIndexedCommitSha;

    @Column(name = "index_generation")
    private UUID indexGeneration;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
        if (indexStatus == null) {
            indexStatus = IndexStatus.PENDING;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}


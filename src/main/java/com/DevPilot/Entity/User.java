package com.DevPilot.Entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name="users")
@Getter
@Setter
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "gh_id", unique = true, nullable = false)
    private Long githubId;

    @Column(name = "username", nullable = false)
    private String gitHubusername;

    @Column(length = 255)
    private String displayName;

    @Column(length = 1000)
    private String avatarUrl;

    @Column(columnDefinition = "Text", nullable = false)
    private String acessToken;

    @Column(columnDefinition = "Text", nullable = false)
    private String tokenScopes;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}



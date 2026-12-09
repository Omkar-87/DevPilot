package com.DevPilot.Repository;

import com.DevPilot.Entity.Repository;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RepoRepository extends JpaRepository<Repository, UUID> {

    List<Repository> findByUserIdByFullNameAsc(UUID userId);
    Optional<Repository> findByIdAndUserId(UUID id,UUID userId);
    Optional<Repository> findByUserIdAndGhRepoId(UUID userId, Long ghRepoId);

    List<Repository> findByFullName(String fullName);

    List<Repository> findByUserIdOrderByFullNameAsc(UUID userId);
}

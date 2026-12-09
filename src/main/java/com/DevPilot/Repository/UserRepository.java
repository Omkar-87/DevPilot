package com.DevPilot.Repository;

import com.DevPilot.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User,UUID> {
    Optional<User>findByGithubId(Long githubId);

    User findByUserid(UUID userId);
}

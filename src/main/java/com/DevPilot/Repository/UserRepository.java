package com.DevPilot.Repository;

import com.DevPilot.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User,UUID> {
    Optional<User>findByGithubId(Long githubId);
}

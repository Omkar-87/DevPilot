
package com.DevPilot.Service;

import com.DevPilot.Entity.User;
import com.DevPilot.Exceptions.NotFoundException;
import com.DevPilot.Repository.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepo;
    private final TextEncryptor textEncryptor;

    @Transactional
    public User upsertFromGithub(
            Map<String, Object> attributes,
            String rawAccessToken,
            String scopes
    ) {

        Object githubIdValue = attributes.get("id");

        if (!(githubIdValue instanceof Number number)) {
            throw new IllegalArgumentException("Invalid GitHub user ID");
        }

        Long githubId = number.longValue();

        String username = (String) attributes.get("login");

        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("GitHub username is missing");
        }

        String displayName = (String) attributes.get("name");

        if (displayName == null || displayName.isBlank()) {
            displayName = username;
        }

        String avatarUrl = (String) attributes.get("avatar_url");

        String encryptedToken = textEncryptor.encrypt(rawAccessToken);

        User user = userRepo.findByGithubId(githubId)
                .orElseGet(User::new);

        user.setGithubId(githubId);
        user.setGitHubusername(username);
        user.setDisplayName(displayName);
        user.setAvatarUrl(avatarUrl);
        user.setAcessToken(encryptedToken);
        user.setTokenScopes(scopes);

        return userRepo.save(user);
    }

    public String decryptAccessToken(User user) {
        return textEncryptor.decrypt(user.getAcessToken());
    }

    public User requiredByid(UUID userId) {
        return userRepo.findById(userId)
                .orElseThrow(() ->
                        new NotFoundException("User not found: " + userId)
                );
    }
}

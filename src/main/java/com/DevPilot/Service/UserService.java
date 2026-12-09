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
    public User upsertFromGithub(Map<String, Object> attributes, String rawAccessToken, String scopes) {
        Object id = attributes.get("id");
        if (!(id instanceof Number githubIdValue)) {
            throw new IllegalArgumentException("GitHub profile is missing a numeric id.");
        }

        String username = requiredAttribute(attributes, "login");
        String displayName = optionalAttribute(attributes, "name");
        if (displayName == null) {
            displayName = username;
        }

        String avatarUrl = optionalAttribute(attributes, "avatar_url");
        User user = userRepo.findByGithubId(githubIdValue.longValue()).orElseGet(User::new);
        user.setAcessToken(textEncryptor.encrypt(rawAccessToken));
        user.setGithubId(githubIdValue.longValue());
        user.setDisplayName(displayName);
        user.setAvatarUrl(avatarUrl);
        user.setTokenScopes(scopes);
        user.setGitHubusername(username);
        return userRepo.save(user);
    }

    public String decryptAccessToken(User user) {
        return textEncryptor.decrypt(user.getAcessToken());
    }

    public User requiredById(UUID userId) {
        return userRepo.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found: " + userId));
    }

    private String requiredAttribute(Map<String, Object> attributes, String name) {
        String value = optionalAttribute(attributes, name);
        if (value == null) {
            throw new IllegalArgumentException("GitHub profile is missing " + name + ".");
        }
        return value;
    }

    private String optionalAttribute(Map<String, Object> attributes, String name) {
        Object value = attributes.get(name);
        if (value == null) {
            return null;
        }
        String text = value.toString().trim();
        return text.isEmpty() ? null : text;
    }
}

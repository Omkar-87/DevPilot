package com.DevPilot.Service;

import com.DevPilot.Entity.User;
import com.DevPilot.Repository.UserRepository;
import com.DevPilot.Security.CryptoConfig;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static net.minidev.asm.DefaultConverter.convertToChar;
import static net.minidev.asm.DefaultConverter.convertToLong;
@Service
@RequiredArgsConstructor
public class UserService {
   private final UserRepository userRepo;
    private  final TextEncryptor textEncryptor;

    @Transactional
    public User upsertFromGithub(Map<String,Object> attributes, String rawAcessToken, String scopes) {
        Long githubId=convertToLong(attributes.get("id"));
        String userName= attributes.get("gitHubusername").toString();
        String displayName= attributes.get("displayName").toString();
        if(displayName==null)
        {
            displayName=userName;
        }
        String avatatUrl= attributes.get("avatarUrl").toString();
        String encryptedToken=textEncryptor.encrypt(rawAcessToken);
        User user=userRepo.findByGithubId(githubId).orElse(new User());
        user.setAcessToken(encryptedToken);
        user.setGithubId(githubId);
        user.setDisplayName(displayName);
        user.setAvatarUrl(avatatUrl);
        user.setTokenScopes(scopes);
        user.setGitHubusername(userName);
        return user;




    }

    public String decryptAccessToken(User user) {
        return textEncryptor.decrypt(user.getAcessToken());
    }

    public User requiredByid(UUID userId) {
        return userRepo.findByUserid(userId);
    }
}

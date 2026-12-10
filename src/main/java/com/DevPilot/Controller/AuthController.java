package com.DevPilot.Controller;

import com.DevPilot.DTO.UserResponse;
import com.DevPilot.Entity.User;
import com.DevPilot.Security.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {
    private final CurrentUser currentUser;

    public AuthController(CurrentUser currentUser) {
        this.currentUser = currentUser;
    }

    @GetMapping("/auth/login")
    public ResponseEntity<Map<String,String>> loginUrl()
    {
        return ResponseEntity.ok(Map.of("url","/oauth2/authorization/github"));
    }
    @GetMapping({"/auth/me", "/ai/me"})
    public ResponseEntity<UserResponse> me() {
        User user = currentUser.get();
        UserResponse response = new UserResponse(
                user.getId(),
                user.getGithubId(),
                user.getGitHubusername(),
                user.getDisplayName(),
                user.getAvatarUrl()
        );
        return ResponseEntity.ok(response);
    }
}


package com.DevPilot.Controller;

import com.DevPilot.DTO.UserResponse;
import com.DevPilot.Entity.User;
import com.DevPilot.Security.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final CurrentUser currentUser;

    public AuthController(CurrentUser currentUser) {
        this.currentUser = currentUser;
    }

    @GetMapping("/login")
    public ResponseEntity<Map<String, String>> loginUrl() {
        return ResponseEntity.ok(Map.of("url", "/oauth2/authorization/github"));
    }

    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>> csrf(CsrfToken csrfToken) {
        return ResponseEntity.ok(Map.of("token", csrfToken.getToken()));
    }

    @GetMapping("/me")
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

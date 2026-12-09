package com.DevPilot.DTO;

import java.util.UUID;

public record UserResponse(UUID id, Long githubId, String gitHubusername, String displayName, String avatarUrl) {

}

package com.DevPilot.Security;

import com.DevPilot.Entity.User;
import com.DevPilot.Exceptions.UnauthorizedException;
import com.DevPilot.Service.AppUserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {

    public User get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof AppUserPrincipal principal)) {
            throw new UnauthorizedException("Session is invalid or expired. Please sign in again.");
        }
        return principal.getUser();
    }
}

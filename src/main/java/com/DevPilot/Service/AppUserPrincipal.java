package com.DevPilot.Service;

import com.DevPilot.Entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.List;
import java.util.Map;

public class AppUserPrincipal implements OAuth2User {
   private final User user;
   private final Map<String, Object> attributes;
   private final List<GrantedAuthority> authorities;

    public AppUserPrincipal(User user, Map<String, Object> attributes) {
        this.user=user;
        this.attributes=attributes;
        this.authorities= AuthorityUtils.createAuthorityList("ROLE_USER");
    }

    @Override
    public Map<String, Object> getAttributes() {
        return attributes;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getName() {
        return user.getGitHubusername();
    }

    public User getUser() {
        return user;

    }
}

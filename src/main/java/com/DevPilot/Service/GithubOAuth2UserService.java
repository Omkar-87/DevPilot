package com.DevPilot.Service;

import com.DevPilot.Entity.User;
import org.jspecify.annotations.Nullable;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class GithubOAuth2UserService implements OAuth2UserService<OAuth2UserRequest,OAuth2User> {
    private final UserService userService;

    public GithubOAuth2UserService(UserService userService) {
        this.userService = userService;
    }

    private final DefaultOAuth2UserService delegate=new DefaultOAuth2UserService();

    @Override
    public @Nullable OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User= delegate.loadUser(userRequest);
        String rawAcessToken=userRequest.getAccessToken().getTokenValue();
        Set<String> scopesSet=userRequest.getAccessToken().getScopes();
        String Scopes=String.join(",",scopesSet);
        User user=userService.upsertFromGithub(oAuth2User.getAttributes(),rawAcessToken,Scopes);

        return new AppUserPrincipal(user,oAuth2User.getAttributes());
    }
}

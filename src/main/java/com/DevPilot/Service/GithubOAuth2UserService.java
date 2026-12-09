package com.DevPilot.Service;

import com.DevPilot.Entity.User;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class GithubOAuth2UserService implements OAuth2UserService<OAuth2UserRequest,OAuth2User> {

    private  final UserService userService;


    private final DefaultOAuth2UserService delegate=new DefaultOAuth2UserService();

    @Override
    public @Nullable OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User= delegate.loadUser(userRequest);
        String rawAccessToken=userRequest.getAccessToken().getTokenValue();
        Set<String> scopes=userRequest.getAccessToken().getScopes();
        String scopeString=String.join(",",scopes);
        User user=userService.upsertFromGithub(oAuth2User.getAttributes(),rawAccessToken,scopeString);

        return new AppUserPrincipal(user,oAuth2User.getAttributes());
    }
}

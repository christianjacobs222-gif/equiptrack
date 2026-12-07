package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.LoginRequest;
import com.christian.equiptrack.dto.ApiDtos.LoginResponse;
import com.christian.equiptrack.model.UserAccount;
import com.christian.equiptrack.repository.UserAccountRepository;
import com.christian.equiptrack.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserAccountRepository users;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, UserAccountRepository users, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.users = users;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.email().toLowerCase(), request.password())
        );
        UserAccount user = users.findByEmailIgnoreCase(request.email()).orElseThrow();
        return new LoginResponse(jwtService.generateToken(user), user.getId(), user.getEmail(),
            user.getFullName(), user.getRole());
    }
}


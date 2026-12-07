package com.christian.equiptrack.service;

import com.christian.equiptrack.dto.ApiDtos.UserCreateRequest;
import com.christian.equiptrack.dto.ApiDtos.UserResponse;
import com.christian.equiptrack.dto.ApiDtos.UserUpdateRequest;
import com.christian.equiptrack.exception.ConflictException;
import com.christian.equiptrack.exception.ResourceNotFoundException;
import com.christian.equiptrack.model.UserAccount;
import com.christian.equiptrack.repository.UserAccountRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;
    private final UserContext userContext;

    public UserService(UserAccountRepository users, PasswordEncoder passwordEncoder, UserContext userContext) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.userContext = userContext;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> list() {
        return users.findAll().stream().map(DtoMapper::user).toList();
    }

    @Transactional
    public UserResponse create(UserCreateRequest request) {
        if (users.existsByEmailIgnoreCase(request.email())) {
            throw new ConflictException("A user with this email address already exists.");
        }
        UserAccount user = new UserAccount(request.email().trim(), request.fullName().trim(),
            passwordEncoder.encode(request.password()), request.role());
        return DtoMapper.user(users.save(user));
    }

    @Transactional
    public UserResponse update(Long id, UserUpdateRequest request) {
        UserAccount user = users.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getId().equals(userContext.currentUser().getId()) && !request.enabled()) {
            throw new ConflictException("You cannot disable your own account.");
        }
        user.setFullName(request.fullName().trim());
        user.setRole(request.role());
        user.setEnabled(request.enabled());
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }
        return DtoMapper.user(users.save(user));
    }
}

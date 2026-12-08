package com.eventplatform.controller;

import com.eventplatform.dto.AuthDtos.*;
import com.eventplatform.security.JwtAuthenticationFilter;
import com.eventplatform.security.SecurityUtils;
import com.eventplatform.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody OrgSignupRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.signup(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(HttpServletRequest request) {
        String token = JwtAuthenticationFilter.extractBearerToken(request);
        authService.logout(token);
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }

    @GetMapping("/me")
    public ResponseEntity<OrganizationProfileDto> getCurrentOrganization() {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(authService.getProfile(orgId));
    }

    @PutMapping("/profile")
    public ResponseEntity<OrganizationProfileDto> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(authService.updateProfile(orgId, request));
    }
}

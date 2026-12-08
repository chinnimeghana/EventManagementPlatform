package com.eventplatform.service;

import com.eventplatform.dto.AuthDtos.*;
import com.eventplatform.entity.Organization;
import com.eventplatform.exception.ConflictException;
import com.eventplatform.exception.ForbiddenException;
import com.eventplatform.exception.ResourceNotFoundException;
import com.eventplatform.repository.OrganizationRepository;
import com.eventplatform.security.JwtTokenProvider;
import com.eventplatform.security.TokenBlacklistService;
import io.jsonwebtoken.Claims;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class AuthService {

    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final TokenBlacklistService tokenBlacklistService;

    public AuthService(
            OrganizationRepository organizationRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider,
            TokenBlacklistService tokenBlacklistService) {
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.tokenBlacklistService = tokenBlacklistService;
    }

    @Transactional
    public AuthResponse signup(OrgSignupRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (organizationRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An organization with this email already exists.");
        }

        Organization org = new Organization();
        org.setName(request.getName().trim());
        org.setEmail(normalizedEmail);
        org.setPhone(request.getPhone().trim());
        org.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        org.setLogoUrl(trimToNull(request.getLogoUrl()));
        org.setDescription(trimToNull(request.getDescription()));
        org.setActive(true);

        Organization saved = organizationRepository.save(org);
        String token = jwtTokenProvider.generateToken(saved.getId(), saved.getEmail(), "ROLE_ORG");

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setRole("ROLE_ORG");
        response.setOrganization(toProfileDto(saved));
        return response;
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Organization org = organizationRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), org.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        if (!org.isActive()) {
            throw new ForbiddenException("Your organization account has been deactivated. Please contact support.");
        }

        String token = jwtTokenProvider.generateToken(org.getId(), org.getEmail(), "ROLE_ORG");

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setRole("ROLE_ORG");
        response.setOrganization(toProfileDto(org));
        return response;
    }

    public void logout(String token) {
        if (StringUtils.hasText(token) && jwtTokenProvider.validateToken(token)) {
            Claims claims = jwtTokenProvider.parseClaims(token);
            tokenBlacklistService.blacklist(token, claims.getExpiration());
        }
    }

    @Transactional(readOnly = true)
    public OrganizationProfileDto getProfile(Long orgId) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found."));
        return toProfileDto(org);
    }

    @Transactional
    public OrganizationProfileDto updateProfile(Long orgId, UpdateProfileRequest request) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found."));
        org.setName(request.getName().trim());
        org.setPhone(request.getPhone().trim());
        org.setLogoUrl(trimToNull(request.getLogoUrl()));
        org.setDescription(trimToNull(request.getDescription()));
        Organization saved = organizationRepository.save(org);
        return toProfileDto(saved);
    }

    public OrganizationProfileDto toProfileDto(Organization org) {
        OrganizationProfileDto dto = new OrganizationProfileDto();
        dto.setId(org.getId());
        dto.setName(org.getName());
        dto.setEmail(org.getEmail());
        dto.setPhone(org.getPhone());
        dto.setLogoUrl(org.getLogoUrl());
        dto.setDescription(org.getDescription());
        dto.setActive(org.isActive());
        dto.setCreatedAt(org.getCreatedAt());
        return dto;
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

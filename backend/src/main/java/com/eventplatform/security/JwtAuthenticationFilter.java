package com.eventplatform.security;

import com.eventplatform.entity.AdminUser;
import com.eventplatform.entity.Organization;
import com.eventplatform.repository.AdminUserRepository;
import com.eventplatform.repository.OrganizationRepository;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider tokenProvider;
    private final TokenBlacklistService tokenBlacklistService;
    private final OrganizationRepository organizationRepository;
    private final AdminUserRepository adminUserRepository;

    public JwtAuthenticationFilter(
            JwtTokenProvider tokenProvider,
            TokenBlacklistService tokenBlacklistService,
            OrganizationRepository organizationRepository,
            AdminUserRepository adminUserRepository) {
        this.tokenProvider = tokenProvider;
        this.tokenBlacklistService = tokenBlacklistService;
        this.organizationRepository = organizationRepository;
        this.adminUserRepository = adminUserRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String token = extractBearerToken(request);
        if (StringUtils.hasText(token)
                && !tokenBlacklistService.isBlacklisted(token)
                && tokenProvider.validateToken(token)) {

            Claims claims = tokenProvider.parseClaims(token);
            String email = claims.getSubject();
            Number userIdNum = claims.get("userId", Number.class);
            String role = claims.get("role", String.class);

            if (userIdNum != null && StringUtils.hasText(role) && isAccountActive(userIdNum.longValue(), role)) {
                AuthenticatedPrincipal principal = new AuthenticatedPrincipal(userIdNum.longValue(), email, role);
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        principal,
                        null,
                        List.of(new SimpleGrantedAuthority(role))
                );
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        }

        filterChain.doFilter(request, response);
    }

    private boolean isAccountActive(Long userId, String role) {
        if ("ROLE_ORG".equals(role)) {
            Optional<Organization> org = organizationRepository.findById(userId);
            return org.map(Organization::isActive).orElse(false);
        }
        if ("ROLE_ADMIN".equals(role)) {
            Optional<AdminUser> admin = adminUserRepository.findById(userId);
            return admin.map(AdminUser::isActive).orElse(false);
        }
        return false;
    }

    public static String extractBearerToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}

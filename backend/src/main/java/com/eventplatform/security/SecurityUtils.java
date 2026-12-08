package com.eventplatform.security;

import com.eventplatform.exception.ForbiddenException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static AuthenticatedPrincipal getCurrentPrincipal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof AuthenticatedPrincipal principal)) {
            throw new ForbiddenException("Authentication required.");
        }
        return principal;
    }

    public static Long getCurrentOrganizationId() {
        AuthenticatedPrincipal principal = getCurrentPrincipal();
        if (!"ROLE_ORG".equals(principal.getRole())) {
            throw new ForbiddenException("Organization access required.");
        }
        return principal.getUserId();
    }

    public static Long getCurrentAdminId() {
        AuthenticatedPrincipal principal = getCurrentPrincipal();
        if (!"ROLE_ADMIN".equals(principal.getRole())) {
            throw new ForbiddenException("Administrator access required.");
        }
        return principal.getUserId();
    }
}

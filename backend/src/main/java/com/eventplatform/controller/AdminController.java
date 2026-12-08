package com.eventplatform.controller;

import com.eventplatform.dto.AdminDtos.*;
import com.eventplatform.dto.AuthDtos.AuthResponse;
import com.eventplatform.dto.AuthDtos.LoginRequest;
import com.eventplatform.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(adminService.login(request));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/organizations")
    public ResponseEntity<List<AdminOrganizationDto>> getOrganizations() {
        return ResponseEntity.ok(adminService.getAllOrganizations());
    }

    @PatchMapping("/organizations/{orgId}/activate")
    public ResponseEntity<AdminOrganizationDto> activateOrganization(@PathVariable Long orgId) {
        return ResponseEntity.ok(adminService.setOrganizationStatus(orgId, true));
    }

    @PatchMapping("/organizations/{orgId}/deactivate")
    public ResponseEntity<AdminOrganizationDto> deactivateOrganization(@PathVariable Long orgId) {
        return ResponseEntity.ok(adminService.setOrganizationStatus(orgId, false));
    }

    @GetMapping("/events")
    public ResponseEntity<List<AdminEventDto>> getEvents() {
        return ResponseEntity.ok(adminService.getAllEvents());
    }

    @PatchMapping("/events/{eventId}/take-down")
    public ResponseEntity<AdminEventDto> takeDownEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(adminService.takeDownEvent(eventId));
    }

    @PatchMapping("/events/{eventId}/restore")
    public ResponseEntity<AdminEventDto> restoreEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(adminService.restoreEvent(eventId));
    }
}

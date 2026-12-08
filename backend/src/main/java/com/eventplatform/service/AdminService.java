package com.eventplatform.service;

import com.eventplatform.dto.AdminDtos.*;
import com.eventplatform.dto.AuthDtos.*;
import com.eventplatform.entity.*;
import com.eventplatform.exception.ForbiddenException;
import com.eventplatform.exception.ResourceNotFoundException;
import com.eventplatform.repository.AdminUserRepository;
import com.eventplatform.repository.EventRepository;
import com.eventplatform.repository.OrganizationRepository;
import com.eventplatform.repository.RegistrationRepository;
import com.eventplatform.security.JwtTokenProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final AdminUserRepository adminUserRepository;
    private final OrganizationRepository organizationRepository;
    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AdminService(
            AdminUserRepository adminUserRepository,
            OrganizationRepository organizationRepository,
            EventRepository eventRepository,
            RegistrationRepository registrationRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider) {
        this.adminUserRepository = adminUserRepository;
        this.organizationRepository = organizationRepository;
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        AdminUser admin = adminUserRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid administrator credentials."));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new BadCredentialsException("Invalid administrator credentials.");
        }
        if (!admin.isActive()) {
            throw new ForbiddenException("Administrator account is inactive.");
        }

        String token = jwtTokenProvider.generateToken(admin.getId(), admin.getEmail(), "ROLE_ADMIN");

        AdminProfileDto adminDto = new AdminProfileDto();
        adminDto.setId(admin.getId());
        adminDto.setName(admin.getName());
        adminDto.setEmail(admin.getEmail());
        adminDto.setActive(admin.isActive());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setRole("ROLE_ADMIN");
        response.setAdmin(adminDto);
        return response;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboardStats() {
        List<Organization> orgs = organizationRepository.findAll();
        List<Event> events = eventRepository.findAll();

        AdminDashboardResponse dto = new AdminDashboardResponse();
        dto.setTotalOrganizations(orgs.size());
        dto.setActiveOrganizations(orgs.stream().filter(Organization::isActive).count());
        dto.setTotalEvents(events.size());
        dto.setPublishedEvents(events.stream().filter(e -> e.getStatus() == EventStatus.PUBLISHED).count());
        dto.setTotalRegistrations(registrationRepository.countByStatus(RegistrationStatus.CONFIRMED));
        return dto;
    }

    @Transactional(readOnly = true)
    public List<AdminOrganizationDto> getAllOrganizations() {
        return organizationRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(org -> {
                    AdminOrganizationDto dto = new AdminOrganizationDto();
                    dto.setId(org.getId());
                    dto.setName(org.getName());
                    dto.setEmail(org.getEmail());
                    dto.setPhone(org.getPhone());
                    dto.setLogoUrl(org.getLogoUrl());
                    dto.setDescription(org.getDescription());
                    dto.setActive(org.isActive());
                    dto.setEventCount(eventRepository.countByOrganizationId(org.getId()));
                    dto.setRegistrationCount(registrationRepository.countByEventOrganizationIdAndStatus(
                            org.getId(), RegistrationStatus.CONFIRMED));
                    dto.setCreatedAt(org.getCreatedAt());
                    return dto;
                })
                .toList();
    }

    @Transactional
    public AdminOrganizationDto setOrganizationStatus(Long orgId, boolean active) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found."));
        org.setActive(active);
        Organization saved = organizationRepository.save(org);

        AdminOrganizationDto dto = new AdminOrganizationDto();
        dto.setId(saved.getId());
        dto.setName(saved.getName());
        dto.setEmail(saved.getEmail());
        dto.setPhone(saved.getPhone());
        dto.setLogoUrl(saved.getLogoUrl());
        dto.setDescription(saved.getDescription());
        dto.setActive(saved.isActive());
        dto.setEventCount(eventRepository.countByOrganizationId(saved.getId()));
        dto.setRegistrationCount(registrationRepository.countByEventOrganizationIdAndStatus(
                saved.getId(), RegistrationStatus.CONFIRMED));
        dto.setCreatedAt(saved.getCreatedAt());
        return dto;
    }

    @Transactional(readOnly = true)
    public List<AdminEventDto> getAllEvents() {
        return eventRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toAdminEventDto)
                .toList();
    }

    @Transactional
    public AdminEventDto takeDownEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found."));
        event.setStatus(EventStatus.TAKEN_DOWN);
        event.setRegistrationClosed(true);
        return toAdminEventDto(eventRepository.save(event));
    }

    @Transactional
    public AdminEventDto restoreEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found."));
        event.setStatus(EventStatus.DRAFT);
        return toAdminEventDto(eventRepository.save(event));
    }

    private AdminEventDto toAdminEventDto(Event e) {
        AdminEventDto dto = new AdminEventDto();
        dto.setId(e.getId());
        dto.setOrganizationId(e.getOrganization().getId());
        dto.setOrganizationName(e.getOrganization().getName());
        dto.setTitle(e.getTitle());
        dto.setSlug(e.getSlug());
        dto.setCategory(e.getCategory());
        dto.setEventDate(e.getEventDate());
        dto.setEventType(e.getEventType());
        dto.setStatus(e.getStatus());
        dto.setMaxCapacity(e.getMaxCapacity());
        dto.setTotalRegistrations(registrationRepository.countByEventIdAndStatus(e.getId(), RegistrationStatus.CONFIRMED));
        dto.setCreatedAt(e.getCreatedAt());
        return dto;
    }
}

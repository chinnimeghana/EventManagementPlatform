package com.eventplatform.controller;

import com.eventplatform.dto.LandingPageDtos.*;
import com.eventplatform.dto.RegistrationDtos.PublicEventDetailResponse;
import com.eventplatform.security.SecurityUtils;
import com.eventplatform.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/landing-page")
public class LandingPageController {

    private final LandingPageService landingPageService;
    private final EventService eventService;
    private final TicketCategoryService ticketCategoryService;
    private final RegistrationFormService registrationFormService;

    public LandingPageController(
            LandingPageService landingPageService,
            EventService eventService,
            TicketCategoryService ticketCategoryService,
            RegistrationFormService registrationFormService) {
        this.landingPageService = landingPageService;
        this.eventService = eventService;
        this.ticketCategoryService = ticketCategoryService;
        this.registrationFormService = registrationFormService;
    }

    @GetMapping
    public ResponseEntity<LandingPageResponse> getLandingPage(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(landingPageService.getLandingPage(orgId, eventId));
    }

    @PutMapping
    public ResponseEntity<LandingPageResponse> updateLandingPage(
            @PathVariable Long eventId,
            @Valid @RequestBody LandingPageRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(landingPageService.updateLandingPage(orgId, eventId, request));
    }

    @PostMapping("/sections")
    public ResponseEntity<PageSectionResponse> addSection(
            @PathVariable Long eventId,
            @Valid @RequestBody PageSectionRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(landingPageService.addSection(orgId, eventId, request));
    }

    @PutMapping("/sections/{sectionId}")
    public ResponseEntity<PageSectionResponse> updateSection(
            @PathVariable Long eventId,
            @PathVariable Long sectionId,
            @Valid @RequestBody PageSectionRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(landingPageService.updateSection(orgId, eventId, sectionId, request));
    }

    @DeleteMapping("/sections/{sectionId}")
    public ResponseEntity<Void> deleteSection(
            @PathVariable Long eventId,
            @PathVariable Long sectionId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        landingPageService.deleteSection(orgId, eventId, sectionId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/sections/reorder")
    public ResponseEntity<List<PageSectionResponse>> reorderSections(
            @PathVariable Long eventId,
            @Valid @RequestBody ReorderSectionsRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(landingPageService.reorderSections(orgId, eventId, request.getSectionIds()));
    }

    @GetMapping("/preview")
    public ResponseEntity<PublicEventDetailResponse> previewLandingPage(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        PublicEventDetailResponse preview = new PublicEventDetailResponse();
        preview.setEvent(eventService.getOrganizationEvent(orgId, eventId));
        preview.setLandingPage(landingPageService.getLandingPage(orgId, eventId));
        preview.setTicketCategories(ticketCategoryService.getCategories(orgId, eventId));
        preview.setRegistrationFields(registrationFormService.getFields(orgId, eventId));
        preview.setRegistrationOpen(true);
        return ResponseEntity.ok(preview);
    }
}

package com.eventplatform.controller;

import com.eventplatform.dto.EventDtos.EventResponse;
import com.eventplatform.dto.RegistrationDtos.*;
import com.eventplatform.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicEventController {

    private final RegistrationService registrationService;

    public PublicEventController(RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping("/events")
    public ResponseEntity<List<EventResponse>> getPublishedEvents() {
        return ResponseEntity.ok(registrationService.getPublishedEvents());
    }

    @GetMapping("/events/{slug}")
    public ResponseEntity<PublicEventDetailResponse> getEventBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(registrationService.getPublicEventBySlug(slug));
    }

    @GetMapping("/events/{slug}/form")
    public ResponseEntity<PublicEventDetailResponse> getEventForm(@PathVariable String slug) {
        return ResponseEntity.ok(registrationService.getPublicEventBySlug(slug));
    }

    @PostMapping("/events/{slug}/register")
    public ResponseEntity<RegistrationResponse> registerParticipant(
            @PathVariable String slug,
            @Valid @RequestBody PublicRegistrationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(registrationService.registerParticipant(slug, request));
    }

    @GetMapping("/registrations/{registrationCode}")
    public ResponseEntity<RegistrationResponse> getConfirmation(@PathVariable String registrationCode) {
        return ResponseEntity.ok(registrationService.getRegistrationByCode(registrationCode));
    }
}

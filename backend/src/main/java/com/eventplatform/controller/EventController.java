package com.eventplatform.controller;

import com.eventplatform.dto.EventDtos.*;
import com.eventplatform.security.SecurityUtils;
import com.eventplatform.service.EventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    public ResponseEntity<EventResponse> createEvent(@Valid @RequestBody EventRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.createEvent(orgId, request));
    }

    @GetMapping
    public ResponseEntity<List<EventResponse>> listEvents() {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.getOrganizationEvents(orgId));
    }

    @GetMapping("/{eventId}")
    public ResponseEntity<EventResponse> getEvent(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.getOrganizationEvent(orgId, eventId));
    }

    @PutMapping("/{eventId}")
    public ResponseEntity<EventResponse> updateEvent(
            @PathVariable Long eventId,
            @Valid @RequestBody EventRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.updateEvent(orgId, eventId, request));
    }

    @DeleteMapping("/{eventId}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        eventService.deleteEvent(orgId, eventId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{eventId}/cancel")
    public ResponseEntity<EventResponse> cancelEvent(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.cancelEvent(orgId, eventId));
    }

    @PostMapping("/{eventId}/publish")
    public ResponseEntity<EventResponse> publishEvent(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.publishEvent(orgId, eventId));
    }

    @PostMapping("/{eventId}/unpublish")
    public ResponseEntity<EventResponse> unpublishEvent(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.unpublishEvent(orgId, eventId));
    }

    @PostMapping("/{eventId}/close-registrations")
    public ResponseEntity<EventResponse> closeRegistrations(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.setRegistrationClosed(orgId, eventId, true));
    }

    @PostMapping("/{eventId}/open-registrations")
    public ResponseEntity<EventResponse> openRegistrations(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.setRegistrationClosed(orgId, eventId, false));
    }

    @GetMapping("/{eventId}/stats")
    public ResponseEntity<EventStatsDto> getEventStats(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.getEventStats(orgId, eventId));
    }
}

package com.eventplatform.controller;

import com.eventplatform.dto.RegistrationDtos.RegistrationResponse;
import com.eventplatform.security.SecurityUtils;
import com.eventplatform.service.RegistrationService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/participants")
public class ParticipantController {

    private final RegistrationService registrationService;

    public ParticipantController(RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<List<RegistrationResponse>> getParticipants(
            @PathVariable Long eventId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long ticketCategoryId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(registrationService.getEventParticipants(
                orgId, eventId, search, ticketCategoryId, fromDate, toDate));
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsv(
            @PathVariable Long eventId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long ticketCategoryId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        String csv = registrationService.exportParticipantsCsv(
                orgId, eventId, search, ticketCategoryId, fromDate, toDate);
        byte[] bytes = csv.getBytes(StandardCharsets.UTF_8);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"participants-event-" + eventId + ".csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(bytes);
    }
}

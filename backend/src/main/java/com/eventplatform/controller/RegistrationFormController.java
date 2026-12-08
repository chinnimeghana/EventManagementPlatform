package com.eventplatform.controller;

import com.eventplatform.dto.RegistrationDtos.RegistrationFieldRequest;
import com.eventplatform.dto.RegistrationDtos.RegistrationFieldResponse;
import com.eventplatform.security.SecurityUtils;
import com.eventplatform.service.RegistrationFormService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/form-fields")
public class RegistrationFormController {

    private final RegistrationFormService registrationFormService;

    public RegistrationFormController(RegistrationFormService registrationFormService) {
        this.registrationFormService = registrationFormService;
    }

    @GetMapping
    public ResponseEntity<List<RegistrationFieldResponse>> getFields(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(registrationFormService.getFields(orgId, eventId));
    }

    @PostMapping
    public ResponseEntity<RegistrationFieldResponse> addField(
            @PathVariable Long eventId,
            @Valid @RequestBody RegistrationFieldRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(registrationFormService.addField(orgId, eventId, request));
    }

    @PutMapping("/{fieldId}")
    public ResponseEntity<RegistrationFieldResponse> updateField(
            @PathVariable Long eventId,
            @PathVariable Long fieldId,
            @Valid @RequestBody RegistrationFieldRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(registrationFormService.updateField(orgId, eventId, fieldId, request));
    }

    @DeleteMapping("/{fieldId}")
    public ResponseEntity<Void> deleteField(
            @PathVariable Long eventId,
            @PathVariable Long fieldId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        registrationFormService.deleteField(orgId, eventId, fieldId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/reorder")
    public ResponseEntity<List<RegistrationFieldResponse>> reorderFields(
            @PathVariable Long eventId,
            @RequestBody List<Long> fieldIds) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(registrationFormService.reorderFields(orgId, eventId, fieldIds));
    }
}

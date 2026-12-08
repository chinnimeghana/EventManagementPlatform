package com.eventplatform.controller;

import com.eventplatform.dto.RegistrationDtos.TicketCategoryRequest;
import com.eventplatform.dto.RegistrationDtos.TicketCategoryResponse;
import com.eventplatform.security.SecurityUtils;
import com.eventplatform.service.TicketCategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/tickets")
public class TicketCategoryController {

    private final TicketCategoryService ticketCategoryService;

    public TicketCategoryController(TicketCategoryService ticketCategoryService) {
        this.ticketCategoryService = ticketCategoryService;
    }

    @GetMapping
    public ResponseEntity<List<TicketCategoryResponse>> getCategories(@PathVariable Long eventId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(ticketCategoryService.getCategories(orgId, eventId));
    }

    @PostMapping
    public ResponseEntity<TicketCategoryResponse> createCategory(
            @PathVariable Long eventId,
            @Valid @RequestBody TicketCategoryRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ticketCategoryService.createCategory(orgId, eventId, request));
    }

    @PutMapping("/{categoryId}")
    public ResponseEntity<TicketCategoryResponse> updateCategory(
            @PathVariable Long eventId,
            @PathVariable Long categoryId,
            @Valid @RequestBody TicketCategoryRequest request) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(ticketCategoryService.updateCategory(orgId, eventId, categoryId, request));
    }

    @DeleteMapping("/{categoryId}")
    public ResponseEntity<Void> deleteCategory(
            @PathVariable Long eventId,
            @PathVariable Long categoryId) {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        ticketCategoryService.deleteCategory(orgId, eventId, categoryId);
        return ResponseEntity.noContent().build();
    }
}

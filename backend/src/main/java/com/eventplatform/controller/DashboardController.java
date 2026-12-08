package com.eventplatform.controller;

import com.eventplatform.dto.EventDtos.DashboardSummaryDto;
import com.eventplatform.security.SecurityUtils;
import com.eventplatform.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final EventService eventService;

    public DashboardController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDto> getSummary() {
        Long orgId = SecurityUtils.getCurrentOrganizationId();
        return ResponseEntity.ok(eventService.getDashboardSummary(orgId));
    }
}

package com.eventplatform.service;

import com.eventplatform.dto.RegistrationDtos.TicketCategoryRequest;
import com.eventplatform.dto.RegistrationDtos.TicketCategoryResponse;
import com.eventplatform.entity.Event;
import com.eventplatform.entity.TicketCategory;
import com.eventplatform.exception.BadRequestException;
import com.eventplatform.exception.ResourceNotFoundException;
import com.eventplatform.repository.TicketCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TicketCategoryService {

    private final TicketCategoryRepository ticketCategoryRepository;
    private final EventService eventService;

    public TicketCategoryService(TicketCategoryRepository ticketCategoryRepository, EventService eventService) {
        this.ticketCategoryRepository = ticketCategoryRepository;
        this.eventService = eventService;
    }

    @Transactional(readOnly = true)
    public List<TicketCategoryResponse> getCategories(Long orgId, Long eventId) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        return ticketCategoryRepository.findByEventIdOrderByIdAsc(event.getId())
                .stream()
                .map(tc -> toResponse(tc, event))
                .toList();
    }

    @Transactional
    public TicketCategoryResponse createCategory(Long orgId, Long eventId, TicketCategoryRequest request) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        validateDates(request);

        TicketCategory category = new TicketCategory();
        category.setEvent(event);
        category.setName(request.getName().trim());
        category.setDescription(trimToNull(request.getDescription()));
        category.setTotalQuantity(request.getTotalQuantity());
        category.setBookedQuantity(0);
        category.setRegistrationStartDate(request.getRegistrationStartDate());
        category.setRegistrationEndDate(request.getRegistrationEndDate());
        category.setActive(request.isActive());

        return toResponse(ticketCategoryRepository.save(category), event);
    }

    @Transactional
    public TicketCategoryResponse updateCategory(Long orgId, Long eventId, Long categoryId, TicketCategoryRequest request) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        TicketCategory category = ticketCategoryRepository.findByIdAndEventId(categoryId, eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket category not found."));

        validateDates(request);
        if (request.getTotalQuantity() < category.getBookedQuantity()) {
            throw new BadRequestException(
                    "Total quantity cannot be less than already booked tickets (" + category.getBookedQuantity() + ").");
        }

        category.setName(request.getName().trim());
        category.setDescription(trimToNull(request.getDescription()));
        category.setTotalQuantity(request.getTotalQuantity());
        category.setRegistrationStartDate(request.getRegistrationStartDate());
        category.setRegistrationEndDate(request.getRegistrationEndDate());
        category.setActive(request.isActive());

        return toResponse(ticketCategoryRepository.save(category), event);
    }

    @Transactional
    public void deleteCategory(Long orgId, Long eventId, Long categoryId) {
        eventService.findOwnedEvent(orgId, eventId);
        TicketCategory category = ticketCategoryRepository.findByIdAndEventId(categoryId, eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket category not found."));

        if (category.getBookedQuantity() > 0) {
            throw new BadRequestException(
                    "Cannot delete a ticket category with existing registrations. You can deactivate it instead.");
        }
        ticketCategoryRepository.delete(category);
    }

    public TicketCategoryResponse toResponse(TicketCategory tc, Event event) {
        TicketCategoryResponse dto = new TicketCategoryResponse();
        dto.setId(tc.getId());
        dto.setEventId(event.getId());
        dto.setName(tc.getName());
        dto.setDescription(tc.getDescription());
        dto.setTotalQuantity(tc.getTotalQuantity());
        dto.setBookedQuantity(tc.getBookedQuantity());
        dto.setRemainingQuantity(tc.getRemainingQuantity());
        dto.setRegistrationStartDate(tc.getRegistrationStartDate());
        dto.setRegistrationEndDate(tc.getRegistrationEndDate());
        dto.setActive(tc.isActive());

        LocalDateTime now = LocalDateTime.now();
        boolean available = true;
        String reason = null;
        if (!tc.isActive()) {
            available = false;
            reason = "Category inactive";
        } else if (now.isBefore(tc.getRegistrationStartDate())) {
            available = false;
            reason = "Registration opens on " + tc.getRegistrationStartDate().toLocalDate();
        } else if (now.isAfter(tc.getRegistrationEndDate())) {
            available = false;
            reason = "Registration ended";
        } else if (tc.getRemainingQuantity() <= 0) {
            available = false;
            reason = "Sold out";
        }
        dto.setAvailableForRegistration(available);
        dto.setAvailabilityReason(reason);
        return dto;
    }

    private void validateDates(TicketCategoryRequest request) {
        if (!request.getRegistrationEndDate().isAfter(request.getRegistrationStartDate())) {
            throw new BadRequestException("Registration end date must be after registration start date.");
        }
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

package com.eventplatform.service;

import com.eventplatform.dto.EventDtos.EventResponse;
import com.eventplatform.dto.RegistrationDtos.*;
import com.eventplatform.entity.*;
import com.eventplatform.exception.BadRequestException;
import com.eventplatform.exception.ConflictException;
import com.eventplatform.exception.ResourceNotFoundException;
import com.eventplatform.repository.*;
import com.eventplatform.validation.DynamicFormValidator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
public class RegistrationService {

    private final EventRepository eventRepository;
    private final LandingPageRepository landingPageRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final RegistrationFieldRepository registrationFieldRepository;
    private final RegistrationRepository registrationRepository;
    private final EventService eventService;
    private final LandingPageService landingPageService;
    private final TicketCategoryService ticketCategoryService;
    private final RegistrationFormService registrationFormService;
    private final DynamicFormValidator dynamicFormValidator;
    private final EmailService emailService;

    public RegistrationService(
            EventRepository eventRepository,
            LandingPageRepository landingPageRepository,
            TicketCategoryRepository ticketCategoryRepository,
            RegistrationFieldRepository registrationFieldRepository,
            RegistrationRepository registrationRepository,
            EventService eventService,
            LandingPageService landingPageService,
            TicketCategoryService ticketCategoryService,
            RegistrationFormService registrationFormService,
            DynamicFormValidator dynamicFormValidator,
            EmailService emailService) {
        this.eventRepository = eventRepository;
        this.landingPageRepository = landingPageRepository;
        this.ticketCategoryRepository = ticketCategoryRepository;
        this.registrationFieldRepository = registrationFieldRepository;
        this.registrationRepository = registrationRepository;
        this.eventService = eventService;
        this.landingPageService = landingPageService;
        this.ticketCategoryService = ticketCategoryService;
        this.registrationFormService = registrationFormService;
        this.dynamicFormValidator = dynamicFormValidator;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public List<EventResponse> getPublishedEvents() {
        return eventRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(e -> e.getStatus() == EventStatus.PUBLISHED)
                .map(eventService::toEventResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PublicEventDetailResponse getPublicEventBySlug(String slug) {
        Event event = eventRepository.findBySlug(slug)
                .filter(e -> e.getStatus() == EventStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Published event not found."));

        LandingPage lp = landingPageRepository.findByEventId(event.getId()).orElse(null);
        List<TicketCategory> categories = ticketCategoryRepository.findByEventIdOrderByIdAsc(event.getId());
        List<RegistrationField> fields = registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(event.getId());

        EventResponse eventDto = eventService.toEventResponse(event);
        List<TicketCategoryResponse> categoryDtos = categories.stream()
                .map(tc -> ticketCategoryService.toResponse(tc, event))
                .toList();

        boolean anyCategoryAvailable = categoryDtos.stream().anyMatch(TicketCategoryResponse::isAvailableForRegistration);
        boolean registrationOpen = true;
        String closedReason = null;

        if (event.isRegistrationClosed()) {
            registrationOpen = false;
            closedReason = "Registrations have been closed by the organizer.";
        } else if (eventDto.getRemainingSeats() <= 0) {
            registrationOpen = false;
            closedReason = "All event seats are full.";
        } else if (!anyCategoryAvailable) {
            registrationOpen = false;
            closedReason = "No ticket categories are currently open for registration.";
        }

        PublicEventDetailResponse response = new PublicEventDetailResponse();
        response.setEvent(eventDto);
        response.setLandingPage(lp != null ? landingPageService.toResponse(lp) : null);
        response.setTicketCategories(categoryDtos);
        response.setRegistrationFields(fields.stream().map(registrationFormService::toResponse).toList());
        response.setRegistrationOpen(registrationOpen);
        response.setRegistrationClosedReason(closedReason);
        return response;
    }

    @Transactional
    public RegistrationResponse registerParticipant(String slug, PublicRegistrationRequest request) {
        Event lookup = eventRepository.findBySlug(slug)
                .filter(e -> e.getStatus() == EventStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Published event not found."));

        // Acquire pessimistic write locks to prevent concurrent overbooking
        Event event = eventRepository.findByIdWithLock(lookup.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found."));

        if (event.getStatus() != EventStatus.PUBLISHED) {
            throw new BadRequestException("This event is not currently accepting registrations.");
        }
        if (event.isRegistrationClosed()) {
            throw new BadRequestException("Registrations for this event are closed.");
        }

        TicketCategory category = ticketCategoryRepository
                .findByIdAndEventIdWithLock(request.getTicketCategoryId(), event.getId())
                .orElseThrow(() -> new BadRequestException("Selected ticket category does not belong to this event."));

        if (!category.isActive()) {
            throw new BadRequestException("Selected ticket category is not active.");
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(category.getRegistrationStartDate())) {
            throw new BadRequestException("Registration for '" + category.getName() + "' has not started yet.");
        }
        if (now.isAfter(category.getRegistrationEndDate())) {
            throw new BadRequestException("Registration deadline for '" + category.getName() + "' has passed.");
        }

        if (category.getBookedQuantity() >= category.getTotalQuantity()) {
            throw new ConflictException("Selected ticket category '" + category.getName() + "' is sold out.");
        }

        long confirmedForEvent = registrationRepository.countByEventIdAndStatus(event.getId(), RegistrationStatus.CONFIRMED);
        if (confirmedForEvent >= event.getMaxCapacity()) {
            event.setRegistrationClosed(true);
            eventRepository.save(event);
            throw new ConflictException("Maximum event registration capacity has been reached.");
        }

        List<RegistrationField> fields = registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(event.getId());
        dynamicFormValidator.validateAnswers(fields, request.getAnswers());

        category.setBookedQuantity(category.getBookedQuantity() + 1);
        ticketCategoryRepository.save(category);

        Registration registration = new Registration();
        registration.setRegistrationCode(generateUniqueRegistrationCode(event.getId()));
        registration.setEvent(event);
        registration.setTicketCategory(category);
        registration.setParticipantName(request.getParticipantName().trim());
        registration.setParticipantEmail(request.getParticipantEmail().trim().toLowerCase());
        registration.setParticipantPhone(request.getParticipantPhone().trim());
        registration.setStatus(RegistrationStatus.CONFIRMED);
        registration.setRegisteredAt(now);

        Map<Long, String> submittedAnswers = request.getAnswers() == null ? Collections.emptyMap() : request.getAnswers();
        for (RegistrationField field : fields) {
            String value = submittedAnswers.get(field.getId());
            RegistrationAnswer answer = new RegistrationAnswer();
            answer.setRegistration(registration);
            answer.setRegistrationField(field);
            answer.setFieldLabelSnapshot(field.getLabel());
            answer.setFieldTypeSnapshot(field.getFieldType().name());
            answer.setAnswerValue(value == null ? "" : value.trim());
            registration.getAnswers().add(answer);
        }

        Registration saved = registrationRepository.save(registration);

        if (confirmedForEvent + 1 >= event.getMaxCapacity()) {
            event.setRegistrationClosed(true);
            eventRepository.save(event);
        }

        boolean emailSent = emailService.sendRegistrationConfirmation(saved);
        return toResponse(saved, emailSent);
    }

    @Transactional(readOnly = true)
    public RegistrationResponse getRegistrationByCode(String registrationCode) {
        Registration registration = registrationRepository.findByRegistrationCode(registrationCode)
                .orElseThrow(() -> new ResourceNotFoundException("Registration confirmation not found."));
        return toResponse(registration, false);
    }

    @Transactional(readOnly = true)
    public List<RegistrationResponse> getEventParticipants(
            Long orgId,
            Long eventId,
            String search,
            Long ticketCategoryId,
            LocalDate fromDate,
            LocalDate toDate) {

        eventService.findOwnedEvent(orgId, eventId);
        LocalDateTime from = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime to = toDate != null ? toDate.atTime(LocalTime.MAX) : null;
        String cleanSearch = search == null ? null : search.trim();

        return registrationRepository.searchParticipants(eventId, cleanSearch, ticketCategoryId, from, to)
                .stream()
                .map(r -> toResponse(r, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public String exportParticipantsCsv(
            Long orgId,
            Long eventId,
            String search,
            Long ticketCategoryId,
            LocalDate fromDate,
            LocalDate toDate) {

        List<RegistrationResponse> participants = getEventParticipants(orgId, eventId, search, ticketCategoryId, fromDate, toDate);
        List<RegistrationField> fields = registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(eventId);

        List<String> dynamicLabels = new ArrayList<>();
        Set<String> seenLabels = new LinkedHashSet<>();
        for (RegistrationField f : fields) {
            if (seenLabels.add(f.getLabel())) {
                dynamicLabels.add(f.getLabel());
            }
        }
        for (RegistrationResponse reg : participants) {
            if (reg.getAnswers() != null) {
                for (RegistrationAnswerDto ans : reg.getAnswers()) {
                    if (seenLabels.add(ans.getFieldLabel())) {
                        dynamicLabels.add(ans.getFieldLabel());
                    }
                }
            }
        }

        StringBuilder csv = new StringBuilder();
        List<String> headers = new ArrayList<>(List.of(
                "Registration ID",
                "Participant Name",
                "Email",
                "Phone",
                "Ticket Category",
                "Status",
                "Registered At"
        ));
        headers.addAll(dynamicLabels);
        csv.append(toCsvRow(headers)).append("\n");

        for (RegistrationResponse reg : participants) {
            Map<String, String> answerByLabel = new HashMap<>();
            if (reg.getAnswers() != null) {
                for (RegistrationAnswerDto ans : reg.getAnswers()) {
                    answerByLabel.put(ans.getFieldLabel(), ans.getAnswerValue() != null ? ans.getAnswerValue() : "");
                }
            }

            List<String> row = new ArrayList<>();
            row.add(reg.getRegistrationCode());
            row.add(reg.getParticipantName());
            row.add(reg.getParticipantEmail());
            row.add(reg.getParticipantPhone());
            row.add(reg.getTicketCategoryName());
            row.add(reg.getStatus().name());
            row.add(reg.getRegisteredAt().toString());
            for (String label : dynamicLabels) {
                row.add(answerByLabel.getOrDefault(label, ""));
            }
            csv.append(toCsvRow(row)).append("\n");
        }

        return csv.toString();
    }

    private RegistrationResponse toResponse(Registration reg, boolean emailSent) {
        RegistrationResponse dto = new RegistrationResponse();
        dto.setId(reg.getId());
        dto.setRegistrationCode(reg.getRegistrationCode());
        dto.setEventId(reg.getEvent().getId());
        dto.setEventTitle(reg.getEvent().getTitle());
        dto.setEventSlug(reg.getEvent().getSlug());
        dto.setTicketCategoryId(reg.getTicketCategory().getId());
        dto.setTicketCategoryName(reg.getTicketCategory().getName());
        dto.setParticipantName(reg.getParticipantName());
        dto.setParticipantEmail(reg.getParticipantEmail());
        dto.setParticipantPhone(reg.getParticipantPhone());
        dto.setStatus(reg.getStatus());
        dto.setRegisteredAt(reg.getRegisteredAt());
        dto.setEmailNotificationSent(emailSent);
        dto.setAnswers(reg.getAnswers().stream().map(ans -> {
            RegistrationAnswerDto a = new RegistrationAnswerDto();
            a.setFieldId(ans.getRegistrationField() != null ? ans.getRegistrationField().getId() : null);
            a.setFieldLabel(ans.getFieldLabelSnapshot());
            a.setFieldType(ans.getFieldTypeSnapshot());
            a.setAnswerValue(ans.getAnswerValue());
            return a;
        }).toList());
        return dto;
    }

    private String generateUniqueRegistrationCode(Long eventId) {
        String code;
        do {
            String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(Locale.ROOT);
            code = "REG-" + eventId + "-" + suffix;
        } while (registrationRepository.findByRegistrationCode(code).isPresent());
        return code;
    }

    private String toCsvRow(List<String> cells) {
        return String.join(",", cells.stream().map(this::escapeCsv).toList());
    }

    private String escapeCsv(String value) {
        if (value == null) return "\"\"";
        String safe = value.replace("\"", "\"\"");
        return "\"" + safe + "\"";
    }
}

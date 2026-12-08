package com.eventplatform.service;

import com.eventplatform.dto.EventDtos.*;
import com.eventplatform.dto.RegistrationDtos.RegistrationResponse;
import com.eventplatform.entity.*;
import com.eventplatform.exception.BadRequestException;
import com.eventplatform.exception.ConflictException;
import com.eventplatform.exception.ResourceNotFoundException;
import com.eventplatform.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final OrganizationRepository organizationRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final RegistrationRepository registrationRepository;
    private final LandingPageRepository landingPageRepository;
    private final ObjectMapper objectMapper;

    public EventService(
            EventRepository eventRepository,
            OrganizationRepository organizationRepository,
            TicketCategoryRepository ticketCategoryRepository,
            RegistrationRepository registrationRepository,
            LandingPageRepository landingPageRepository,
            ObjectMapper objectMapper) {
        this.eventRepository = eventRepository;
        this.organizationRepository = organizationRepository;
        this.ticketCategoryRepository = ticketCategoryRepository;
        this.registrationRepository = registrationRepository;
        this.landingPageRepository = landingPageRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public EventResponse createEvent(Long orgId, EventRequest request) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found."));

        validateEventRequest(request);

        String slug = generateUniqueSlug(
                StringUtils.hasText(request.getSlug()) ? request.getSlug() : request.getTitle(),
                null
        );

        Event event = new Event();
        event.setOrganization(org);
        applyEventFields(event, request, slug);
        event.setStatus(EventStatus.DRAFT);
        event.setRegistrationClosed(false);

        Event saved = eventRepository.save(event);
        createDefaultLandingPage(saved);
        return toEventResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<EventResponse> getOrganizationEvents(Long orgId) {
        return eventRepository.findByOrganizationIdOrderByCreatedAtDesc(orgId)
                .stream()
                .map(this::toEventResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public EventResponse getOrganizationEvent(Long orgId, Long eventId) {
        Event event = findOwnedEvent(orgId, eventId);
        return toEventResponse(event);
    }

    @Transactional
    public EventResponse updateEvent(Long orgId, Long eventId, EventRequest request) {
        Event event = findOwnedEvent(orgId, eventId);
        validateEventRequest(request);

        long confirmedCount = registrationRepository.countByEventIdAndStatus(eventId, RegistrationStatus.CONFIRMED);
        if (request.getMaxCapacity() < confirmedCount) {
            throw new BadRequestException(
                    "Maximum capacity cannot be less than already confirmed registrations (" + confirmedCount + ").");
        }

        String targetSlug = event.getSlug();
        if (StringUtils.hasText(request.getSlug())) {
            String normalizedRequested = normalizeSlug(request.getSlug());
            if (!normalizedRequested.equals(event.getSlug())) {
                if (eventRepository.existsBySlug(normalizedRequested)) {
                    throw new ConflictException("The slug '" + normalizedRequested + "' is already in use.");
                }
                targetSlug = normalizedRequested;
            }
        }

        applyEventFields(event, request, targetSlug);
        if (confirmedCount < event.getMaxCapacity() && event.getStatus() == EventStatus.PUBLISHED) {
            // Leave manual registrationClosed untouched unless user reopens explicitly
        }

        Event saved = eventRepository.save(event);
        return toEventResponse(saved);
    }

    @Transactional
    public void deleteEvent(Long orgId, Long eventId) {
        Event event = findOwnedEvent(orgId, eventId);
        eventRepository.delete(event);
    }

    @Transactional
    public EventResponse cancelEvent(Long orgId, Long eventId) {
        Event event = findOwnedEvent(orgId, eventId);
        if (event.getStatus() == EventStatus.TAKEN_DOWN) {
            throw new BadRequestException("Event has been taken down by platform administration.");
        }
        event.setStatus(EventStatus.CANCELLED);
        event.setRegistrationClosed(true);
        return toEventResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse publishEvent(Long orgId, Long eventId) {
        Event event = findOwnedEvent(orgId, eventId);
        if (event.getStatus() == EventStatus.TAKEN_DOWN) {
            throw new BadRequestException("This event was taken down by an administrator and cannot be published.");
        }
        if (event.getStatus() == EventStatus.CANCELLED) {
            throw new BadRequestException("Cancelled events cannot be published.");
        }
        List<TicketCategory> categories = ticketCategoryRepository.findByEventIdOrderByIdAsc(eventId);
        if (categories.isEmpty()) {
            throw new BadRequestException("Please add at least one ticket category before publishing the event.");
        }
        event.setStatus(EventStatus.PUBLISHED);
        return toEventResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse unpublishEvent(Long orgId, Long eventId) {
        Event event = findOwnedEvent(orgId, eventId);
        if (event.getStatus() == EventStatus.TAKEN_DOWN) {
            throw new BadRequestException("This event was taken down by an administrator.");
        }
        event.setStatus(EventStatus.DRAFT);
        return toEventResponse(eventRepository.save(event));
    }

    @Transactional
    public EventResponse setRegistrationClosed(Long orgId, Long eventId, boolean closed) {
        Event event = findOwnedEvent(orgId, eventId);
        event.setRegistrationClosed(closed);
        return toEventResponse(eventRepository.save(event));
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDto getDashboardSummary(Long orgId) {
        LocalDate today = LocalDate.now();
        List<Event> allEvents = eventRepository.findByOrganizationIdOrderByCreatedAtDesc(orgId);

        long totalEvents = allEvents.size();
        long activeEvents = allEvents.stream()
                .filter(e -> e.getStatus() == EventStatus.PUBLISHED)
                .count();
        long upcomingEvents = allEvents.stream()
                .filter(e -> !e.getEventDate().isBefore(today) && e.getStatus() != EventStatus.CANCELLED && e.getStatus() != EventStatus.TAKEN_DOWN)
                .count();
        long pastEvents = allEvents.stream()
                .filter(e -> e.getEventDate().isBefore(today))
                .count();
        long totalRegistrations = registrationRepository.countByEventOrganizationIdAndStatus(orgId, RegistrationStatus.CONFIRMED);

        List<EventResponse> upcomingList = allEvents.stream()
                .filter(e -> !e.getEventDate().isBefore(today) && e.getStatus() != EventStatus.CANCELLED && e.getStatus() != EventStatus.TAKEN_DOWN)
                .limit(5)
                .map(this::toEventResponse)
                .toList();

        List<RegistrationResponse> recentRegs = registrationRepository
                .findTop10ByEventOrganizationIdOrderByRegisteredAtDesc(orgId)
                .stream()
                .map(this::toSimpleRegistrationResponse)
                .toList();

        DashboardSummaryDto dto = new DashboardSummaryDto();
        dto.setTotalEvents(totalEvents);
        dto.setActiveEvents(activeEvents);
        dto.setTotalRegistrations(totalRegistrations);
        dto.setUpcomingEvents(upcomingEvents);
        dto.setPastEvents(pastEvents);
        dto.setUpcomingEventsList(upcomingList);
        dto.setRecentRegistrations(recentRegs);
        return dto;
    }

    @Transactional(readOnly = true)
    public EventStatsDto getEventStats(Long orgId, Long eventId) {
        Event event = findOwnedEvent(orgId, eventId);
        long totalRegs = registrationRepository.countByEventIdAndStatus(eventId, RegistrationStatus.CONFIRMED);
        List<TicketCategory> categories = ticketCategoryRepository.findByEventIdOrderByIdAsc(eventId);

        List<TicketCategoryStats> catStats = categories.stream().map(tc -> {
            TicketCategoryStats s = new TicketCategoryStats();
            s.setCategoryId(tc.getId());
            s.setCategoryName(tc.getName());
            s.setTotalQuantity(tc.getTotalQuantity());
            s.setBookedQuantity(tc.getBookedQuantity());
            s.setRemainingQuantity(tc.getRemainingQuantity());
            return s;
        }).toList();

        EventStatsDto stats = new EventStatsDto();
        stats.setTotalRegistrations(totalRegs);
        stats.setMaxCapacity(event.getMaxCapacity());
        stats.setRemainingSeats(Math.max(0, event.getMaxCapacity() - totalRegs));
        stats.setTicketCategoryStats(catStats);
        return stats;
    }

    public Event findOwnedEvent(Long orgId, Long eventId) {
        return eventRepository.findByIdAndOrganizationId(eventId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found or access denied."));
    }

    public EventResponse toEventResponse(Event event) {
        long totalRegs = registrationRepository.countByEventIdAndStatus(event.getId(), RegistrationStatus.CONFIRMED);
        EventResponse dto = new EventResponse();
        dto.setId(event.getId());
        dto.setOrganizationId(event.getOrganization().getId());
        dto.setOrganizationName(event.getOrganization().getName());
        dto.setOrganizationLogoUrl(event.getOrganization().getLogoUrl());
        dto.setTitle(event.getTitle());
        dto.setSlug(event.getSlug());
        dto.setDescription(event.getDescription());
        dto.setCategory(event.getCategory());
        dto.setEventDate(event.getEventDate());
        dto.setStartTime(event.getStartTime());
        dto.setEndTime(event.getEndTime());
        dto.setEventType(event.getEventType());
        dto.setVenue(event.getVenue());
        dto.setLocationAddress(event.getLocationAddress());
        dto.setOnlineMeetingLink(event.getOnlineMeetingLink());
        dto.setOrganizerName(event.getOrganizerName());
        dto.setOrganizerDetails(event.getOrganizerDetails());
        dto.setContactEmail(event.getContactEmail());
        dto.setContactPhone(event.getContactPhone());
        dto.setBannerUrl(event.getBannerUrl());
        dto.setLogoUrl(event.getLogoUrl());
        dto.setMaxCapacity(event.getMaxCapacity());
        dto.setTotalRegistrations(totalRegs);
        dto.setRemainingSeats(Math.max(0, event.getMaxCapacity() - totalRegs));
        dto.setStatus(event.getStatus());
        dto.setRegistrationClosed(event.isRegistrationClosed());
        dto.setCreatedAt(event.getCreatedAt());
        dto.setUpdatedAt(event.getUpdatedAt());
        return dto;
    }

    private RegistrationResponse toSimpleRegistrationResponse(Registration r) {
        RegistrationResponse dto = new RegistrationResponse();
        dto.setId(r.getId());
        dto.setRegistrationCode(r.getRegistrationCode());
        dto.setEventId(r.getEvent().getId());
        dto.setEventTitle(r.getEvent().getTitle());
        dto.setEventSlug(r.getEvent().getSlug());
        dto.setTicketCategoryId(r.getTicketCategory().getId());
        dto.setTicketCategoryName(r.getTicketCategory().getName());
        dto.setParticipantName(r.getParticipantName());
        dto.setParticipantEmail(r.getParticipantEmail());
        dto.setParticipantPhone(r.getParticipantPhone());
        dto.setStatus(r.getStatus());
        dto.setRegisteredAt(r.getRegisteredAt());
        return dto;
    }

    private void validateEventRequest(EventRequest request) {
        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new BadRequestException("End time must be after start time.");
        }
        if ((request.getEventType() == EventType.OFFLINE || request.getEventType() == EventType.HYBRID)
                && !StringUtils.hasText(request.getVenue())) {
            throw new BadRequestException("Venue is required for offline or hybrid events.");
        }
    }

    private void applyEventFields(Event event, EventRequest req, String slug) {
        event.setTitle(req.getTitle().trim());
        event.setSlug(slug);
        event.setDescription(req.getDescription().trim());
        event.setCategory(req.getCategory().trim());
        event.setEventDate(req.getEventDate());
        event.setStartTime(req.getStartTime());
        event.setEndTime(req.getEndTime());
        event.setEventType(req.getEventType());
        event.setVenue(trimToNull(req.getVenue()));
        event.setLocationAddress(trimToNull(req.getLocationAddress()));
        event.setOnlineMeetingLink(trimToNull(req.getOnlineMeetingLink()));
        event.setOrganizerName(req.getOrganizerName().trim());
        event.setOrganizerDetails(trimToNull(req.getOrganizerDetails()));
        event.setContactEmail(req.getContactEmail().trim());
        event.setContactPhone(trimToNull(req.getContactPhone()));
        event.setBannerUrl(trimToNull(req.getBannerUrl()));
        event.setLogoUrl(trimToNull(req.getLogoUrl()));
        event.setMaxCapacity(req.getMaxCapacity());
    }

    private void createDefaultLandingPage(Event event) {
        LandingPage lp = new LandingPage();
        lp.setEvent(event);
        lp.setTemplateName("MODERN_SAAS");
        lp.setHeroHeading(event.getTitle());
        lp.setHeroSubheading(event.getDescription().length() > 160
                ? event.getDescription().substring(0, 157) + "..."
                : event.getDescription());
        lp.setAboutHeading("About " + event.getTitle());
        lp.setAboutContent(event.getDescription());
        lp.setBannerUrl(event.getBannerUrl());
        lp.setPrimaryColor("#4F46E5");
        lp.setSecondaryColor("#0EA5E9");
        lp.setBackgroundColor("#F8FAFC");
        lp.setFontFamily("Inter");
        lp.setButtonStyle("ROUNDED");
        lp.setShowHeroCta(true);

        try {
            lp.setHighlightsJson(objectMapper.writeValueAsString(List.of(
                    "Free Registration & Instant Confirmation",
                    "Curated Sessions & Networking",
                    "Live Q&A with Organizers"
            )));
            lp.setGalleryImagesJson("[]");

            PageSection aboutSection = new PageSection();
            aboutSection.setLandingPage(lp);
            aboutSection.setSectionType(SectionType.ABOUT);
            aboutSection.setTitle("About the Event");
            aboutSection.setSubtitle("What makes this event special");
            aboutSection.setContentJson(objectMapper.writeValueAsString(Map.of(
                    "text", event.getDescription(),
                    "imageUrl", event.getBannerUrl() != null ? event.getBannerUrl() : ""
            )));
            aboutSection.setDisplayOrder(0);
            aboutSection.setVisible(true);

            PageSection contactSection = new PageSection();
            contactSection.setLandingPage(lp);
            contactSection.setSectionType(SectionType.CONTACT);
            contactSection.setTitle("Contact Information");
            contactSection.setSubtitle("Reach out to the event team");
            contactSection.setContentJson(objectMapper.writeValueAsString(Map.of(
                    "email", event.getContactEmail(),
                    "phone", event.getContactPhone() != null ? event.getContactPhone() : "",
                    "organizer", event.getOrganizerName(),
                    "website", ""
            )));
            contactSection.setDisplayOrder(1);
            contactSection.setVisible(true);

            lp.getSections().add(aboutSection);
            lp.getSections().add(contactSection);
        } catch (Exception ignored) {
            lp.setHighlightsJson("[]");
            lp.setGalleryImagesJson("[]");
        }

        landingPageRepository.save(lp);
    }

    private String generateUniqueSlug(String source, Long currentEventId) {
        String base = normalizeSlug(source);
        if (base.isEmpty()) {
            base = "event";
        }
        String candidate = base;
        int suffix = 2;
        while (eventRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix;
            suffix++;
        }
        return candidate;
    }

    public static String normalizeSlug(String raw) {
        if (raw == null) return "";
        return raw.toLowerCase(Locale.ROOT)
                .trim()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("[\\s-]+", "-")
                .replaceAll("^-+|-+$", "");
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

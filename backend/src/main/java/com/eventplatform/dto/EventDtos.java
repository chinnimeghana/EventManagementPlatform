package com.eventplatform.dto;

import com.eventplatform.entity.EventStatus;
import com.eventplatform.entity.EventType;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public final class EventDtos {

    private EventDtos() {}

    public static class EventRequest {
        @NotBlank(message = "Event name is required")
        @Size(min = 3, max = 200, message = "Event name must be between 3 and 200 characters")
        private String title;

        @Size(max = 220, message = "Slug cannot exceed 220 characters")
        private String slug;

        @NotBlank(message = "Event description is required")
        private String description;

        @NotBlank(message = "Category is required")
        @Size(max = 100)
        private String category;

        @NotNull(message = "Event date is required")
        private LocalDate eventDate;

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;

        @NotNull(message = "Event type is required")
        private EventType eventType;

        @Size(max = 255)
        private String venue;

        @Size(max = 500)
        private String locationAddress;

        @Size(max = 500)
        private String onlineMeetingLink;

        @NotBlank(message = "Organizer name is required")
        @Size(max = 150)
        private String organizerName;

        private String organizerDetails;

        @NotBlank(message = "Contact email is required")
        @Email(message = "Please enter a valid contact email")
        private String contactEmail;

        @Pattern(regexp = "^$|^([+]?[0-9\\s()-]{7,20})$", message = "Please enter a valid contact phone number")
        private String contactPhone;

        @Size(max = 500)
        private String bannerUrl;

        @Size(max = 500)
        private String logoUrl;

        @NotNull(message = "Maximum registration capacity is required")
        @Min(value = 1, message = "Maximum capacity must be at least 1")
        @Max(value = 1000000, message = "Maximum capacity is too large")
        private Integer maxCapacity;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public LocalDate getEventDate() { return eventDate; }
        public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
        public LocalTime getStartTime() { return startTime; }
        public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
        public LocalTime getEndTime() { return endTime; }
        public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
        public EventType getEventType() { return eventType; }
        public void setEventType(EventType eventType) { this.eventType = eventType; }
        public String getVenue() { return venue; }
        public void setVenue(String venue) { this.venue = venue; }
        public String getLocationAddress() { return locationAddress; }
        public void setLocationAddress(String locationAddress) { this.locationAddress = locationAddress; }
        public String getOnlineMeetingLink() { return onlineMeetingLink; }
        public void setOnlineMeetingLink(String onlineMeetingLink) { this.onlineMeetingLink = onlineMeetingLink; }
        public String getOrganizerName() { return organizerName; }
        public void setOrganizerName(String organizerName) { this.organizerName = organizerName; }
        public String getOrganizerDetails() { return organizerDetails; }
        public void setOrganizerDetails(String organizerDetails) { this.organizerDetails = organizerDetails; }
        public String getContactEmail() { return contactEmail; }
        public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
        public String getBannerUrl() { return bannerUrl; }
        public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }
        public String getLogoUrl() { return logoUrl; }
        public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
        public Integer getMaxCapacity() { return maxCapacity; }
        public void setMaxCapacity(Integer maxCapacity) { this.maxCapacity = maxCapacity; }
    }

    public static class EventResponse {
        private Long id;
        private Long organizationId;
        private String organizationName;
        private String organizationLogoUrl;
        private String title;
        private String slug;
        private String description;
        private String category;
        private LocalDate eventDate;
        private LocalTime startTime;
        private LocalTime endTime;
        private EventType eventType;
        private String venue;
        private String locationAddress;
        private String onlineMeetingLink;
        private String organizerName;
        private String organizerDetails;
        private String contactEmail;
        private String contactPhone;
        private String bannerUrl;
        private String logoUrl;
        private Integer maxCapacity;
        private long totalRegistrations;
        private long remainingSeats;
        private EventStatus status;
        private boolean registrationClosed;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOrganizationId() { return organizationId; }
        public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }
        public String getOrganizationName() { return organizationName; }
        public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
        public String getOrganizationLogoUrl() { return organizationLogoUrl; }
        public void setOrganizationLogoUrl(String organizationLogoUrl) { this.organizationLogoUrl = organizationLogoUrl; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public LocalDate getEventDate() { return eventDate; }
        public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
        public LocalTime getStartTime() { return startTime; }
        public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
        public LocalTime getEndTime() { return endTime; }
        public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
        public EventType getEventType() { return eventType; }
        public void setEventType(EventType eventType) { this.eventType = eventType; }
        public String getVenue() { return venue; }
        public void setVenue(String venue) { this.venue = venue; }
        public String getLocationAddress() { return locationAddress; }
        public void setLocationAddress(String locationAddress) { this.locationAddress = locationAddress; }
        public String getOnlineMeetingLink() { return onlineMeetingLink; }
        public void setOnlineMeetingLink(String onlineMeetingLink) { this.onlineMeetingLink = onlineMeetingLink; }
        public String getOrganizerName() { return organizerName; }
        public void setOrganizerName(String organizerName) { this.organizerName = organizerName; }
        public String getOrganizerDetails() { return organizerDetails; }
        public void setOrganizerDetails(String organizerDetails) { this.organizerDetails = organizerDetails; }
        public String getContactEmail() { return contactEmail; }
        public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
        public String getBannerUrl() { return bannerUrl; }
        public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }
        public String getLogoUrl() { return logoUrl; }
        public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
        public Integer getMaxCapacity() { return maxCapacity; }
        public void setMaxCapacity(Integer maxCapacity) { this.maxCapacity = maxCapacity; }
        public long getTotalRegistrations() { return totalRegistrations; }
        public void setTotalRegistrations(long totalRegistrations) { this.totalRegistrations = totalRegistrations; }
        public long getRemainingSeats() { return remainingSeats; }
        public void setRemainingSeats(long remainingSeats) { this.remainingSeats = remainingSeats; }
        public EventStatus getStatus() { return status; }
        public void setStatus(EventStatus status) { this.status = status; }
        public boolean isRegistrationClosed() { return registrationClosed; }
        public void setRegistrationClosed(boolean registrationClosed) { this.registrationClosed = registrationClosed; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    }

    public static class DashboardSummaryDto {
        private long totalEvents;
        private long activeEvents;
        private long totalRegistrations;
        private long upcomingEvents;
        private long pastEvents;
        private List<EventResponse> upcomingEventsList;
        private List<RegistrationDtos.RegistrationResponse> recentRegistrations;

        public long getTotalEvents() { return totalEvents; }
        public void setTotalEvents(long totalEvents) { this.totalEvents = totalEvents; }
        public long getActiveEvents() { return activeEvents; }
        public void setActiveEvents(long activeEvents) { this.activeEvents = activeEvents; }
        public long getTotalRegistrations() { return totalRegistrations; }
        public void setTotalRegistrations(long totalRegistrations) { this.totalRegistrations = totalRegistrations; }
        public long getUpcomingEvents() { return upcomingEvents; }
        public void setUpcomingEvents(long upcomingEvents) { this.upcomingEvents = upcomingEvents; }
        public long getPastEvents() { return pastEvents; }
        public void setPastEvents(long pastEvents) { this.pastEvents = pastEvents; }
        public List<EventResponse> getUpcomingEventsList() { return upcomingEventsList; }
        public void setUpcomingEventsList(List<EventResponse> upcomingEventsList) { this.upcomingEventsList = upcomingEventsList; }
        public List<RegistrationDtos.RegistrationResponse> getRecentRegistrations() { return recentRegistrations; }
        public void setRecentRegistrations(List<RegistrationDtos.RegistrationResponse> recentRegistrations) { this.recentRegistrations = recentRegistrations; }
    }

    public static class EventStatsDto {
        private long totalRegistrations;
        private long maxCapacity;
        private long remainingSeats;
        private List<TicketCategoryStats> ticketCategoryStats;

        public long getTotalRegistrations() { return totalRegistrations; }
        public void setTotalRegistrations(long totalRegistrations) { this.totalRegistrations = totalRegistrations; }
        public long getMaxCapacity() { return maxCapacity; }
        public void setMaxCapacity(long maxCapacity) { this.maxCapacity = maxCapacity; }
        public long getRemainingSeats() { return remainingSeats; }
        public void setRemainingSeats(long remainingSeats) { this.remainingSeats = remainingSeats; }
        public List<TicketCategoryStats> getTicketCategoryStats() { return ticketCategoryStats; }
        public void setTicketCategoryStats(List<TicketCategoryStats> ticketCategoryStats) { this.ticketCategoryStats = ticketCategoryStats; }
    }

    public static class TicketCategoryStats {
        private Long categoryId;
        private String categoryName;
        private int totalQuantity;
        private int bookedQuantity;
        private int remainingQuantity;

        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public int getTotalQuantity() { return totalQuantity; }
        public void setTotalQuantity(int totalQuantity) { this.totalQuantity = totalQuantity; }
        public int getBookedQuantity() { return bookedQuantity; }
        public void setBookedQuantity(int bookedQuantity) { this.bookedQuantity = bookedQuantity; }
        public int getRemainingQuantity() { return remainingQuantity; }
        public void setRemainingQuantity(int remainingQuantity) { this.remainingQuantity = remainingQuantity; }
    }
}

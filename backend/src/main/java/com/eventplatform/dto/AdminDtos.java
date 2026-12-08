package com.eventplatform.dto;

import com.eventplatform.entity.EventStatus;
import com.eventplatform.entity.EventType;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class AdminDtos {

    private AdminDtos() {}

    public static class AdminDashboardResponse {
        private long totalOrganizations;
        private long activeOrganizations;
        private long totalEvents;
        private long publishedEvents;
        private long totalRegistrations;

        public long getTotalOrganizations() { return totalOrganizations; }
        public void setTotalOrganizations(long totalOrganizations) { this.totalOrganizations = totalOrganizations; }
        public long getActiveOrganizations() { return activeOrganizations; }
        public void setActiveOrganizations(long activeOrganizations) { this.activeOrganizations = activeOrganizations; }
        public long getTotalEvents() { return totalEvents; }
        public void setTotalEvents(long totalEvents) { this.totalEvents = totalEvents; }
        public long getPublishedEvents() { return publishedEvents; }
        public void setPublishedEvents(long publishedEvents) { this.publishedEvents = publishedEvents; }
        public long getTotalRegistrations() { return totalRegistrations; }
        public void setTotalRegistrations(long totalRegistrations) { this.totalRegistrations = totalRegistrations; }
    }

    public static class AdminOrganizationDto {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private String logoUrl;
        private String description;
        private boolean active;
        private long eventCount;
        private long registrationCount;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getLogoUrl() { return logoUrl; }
        public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public long getEventCount() { return eventCount; }
        public void setEventCount(long eventCount) { this.eventCount = eventCount; }
        public long getRegistrationCount() { return registrationCount; }
        public void setRegistrationCount(long registrationCount) { this.registrationCount = registrationCount; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class AdminEventDto {
        private Long id;
        private Long organizationId;
        private String organizationName;
        private String title;
        private String slug;
        private String category;
        private LocalDate eventDate;
        private EventType eventType;
        private EventStatus status;
        private Integer maxCapacity;
        private long totalRegistrations;
        private LocalDateTime createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOrganizationId() { return organizationId; }
        public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }
        public String getOrganizationName() { return organizationName; }
        public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public LocalDate getEventDate() { return eventDate; }
        public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
        public EventType getEventType() { return eventType; }
        public void setEventType(EventType eventType) { this.eventType = eventType; }
        public EventStatus getStatus() { return status; }
        public void setStatus(EventStatus status) { this.status = status; }
        public Integer getMaxCapacity() { return maxCapacity; }
        public void setMaxCapacity(Integer maxCapacity) { this.maxCapacity = maxCapacity; }
        public long getTotalRegistrations() { return totalRegistrations; }
        public void setTotalRegistrations(long totalRegistrations) { this.totalRegistrations = totalRegistrations; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}

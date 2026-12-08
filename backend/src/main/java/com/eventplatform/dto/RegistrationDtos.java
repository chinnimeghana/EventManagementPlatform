package com.eventplatform.dto;

import com.eventplatform.entity.FieldType;
import com.eventplatform.entity.RegistrationStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class RegistrationDtos {

    private RegistrationDtos() {}

    public static class RegistrationFieldRequest {
        @NotBlank(message = "Field label is required")
        @Size(max = 200)
        private String label;

        @NotNull(message = "Field type is required")
        private FieldType fieldType;

        @Size(max = 255)
        private String placeholder;

        private boolean required;

        private List<String> options;

        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public FieldType getFieldType() { return fieldType; }
        public void setFieldType(FieldType fieldType) { this.fieldType = fieldType; }
        public String getPlaceholder() { return placeholder; }
        public void setPlaceholder(String placeholder) { this.placeholder = placeholder; }
        public boolean isRequired() { return required; }
        public void setRequired(boolean required) { this.required = required; }
        public List<String> getOptions() { return options; }
        public void setOptions(List<String> options) { this.options = options; }
    }

    public static class RegistrationFieldResponse {
        private Long id;
        private String fieldKey;
        private String label;
        private FieldType fieldType;
        private String placeholder;
        private boolean required;
        private List<String> options;
        private Integer displayOrder;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFieldKey() { return fieldKey; }
        public void setFieldKey(String fieldKey) { this.fieldKey = fieldKey; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public FieldType getFieldType() { return fieldType; }
        public void setFieldType(FieldType fieldType) { this.fieldType = fieldType; }
        public String getPlaceholder() { return placeholder; }
        public void setPlaceholder(String placeholder) { this.placeholder = placeholder; }
        public boolean isRequired() { return required; }
        public void setRequired(boolean required) { this.required = required; }
        public List<String> getOptions() { return options; }
        public void setOptions(List<String> options) { this.options = options; }
        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    }

    public static class TicketCategoryRequest {
        @NotBlank(message = "Ticket category name is required")
        @Size(max = 120)
        private String name;

        @Size(max = 500)
        private String description;

        @NotNull(message = "Total quantity is required")
        @Min(value = 1, message = "Total quantity must be at least 1")
        private Integer totalQuantity;

        @NotNull(message = "Registration start date is required")
        private LocalDateTime registrationStartDate;

        @NotNull(message = "Registration end date is required")
        private LocalDateTime registrationEndDate;

        private boolean active = true;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getTotalQuantity() { return totalQuantity; }
        public void setTotalQuantity(Integer totalQuantity) { this.totalQuantity = totalQuantity; }
        public LocalDateTime getRegistrationStartDate() { return registrationStartDate; }
        public void setRegistrationStartDate(LocalDateTime registrationStartDate) { this.registrationStartDate = registrationStartDate; }
        public LocalDateTime getRegistrationEndDate() { return registrationEndDate; }
        public void setRegistrationEndDate(LocalDateTime registrationEndDate) { this.registrationEndDate = registrationEndDate; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class TicketCategoryResponse {
        private Long id;
        private Long eventId;
        private String name;
        private String description;
        private Integer totalQuantity;
        private Integer bookedQuantity;
        private Integer remainingQuantity;
        private LocalDateTime registrationStartDate;
        private LocalDateTime registrationEndDate;
        private boolean active;
        private boolean availableForRegistration;
        private String availabilityReason;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getEventId() { return eventId; }
        public void setEventId(Long eventId) { this.eventId = eventId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getTotalQuantity() { return totalQuantity; }
        public void setTotalQuantity(Integer totalQuantity) { this.totalQuantity = totalQuantity; }
        public Integer getBookedQuantity() { return bookedQuantity; }
        public void setBookedQuantity(Integer bookedQuantity) { this.bookedQuantity = bookedQuantity; }
        public Integer getRemainingQuantity() { return remainingQuantity; }
        public void setRemainingQuantity(Integer remainingQuantity) { this.remainingQuantity = remainingQuantity; }
        public LocalDateTime getRegistrationStartDate() { return registrationStartDate; }
        public void setRegistrationStartDate(LocalDateTime registrationStartDate) { this.registrationStartDate = registrationStartDate; }
        public LocalDateTime getRegistrationEndDate() { return registrationEndDate; }
        public void setRegistrationEndDate(LocalDateTime registrationEndDate) { this.registrationEndDate = registrationEndDate; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public boolean isAvailableForRegistration() { return availableForRegistration; }
        public void setAvailableForRegistration(boolean availableForRegistration) { this.availableForRegistration = availableForRegistration; }
        public String getAvailabilityReason() { return availabilityReason; }
        public void setAvailabilityReason(String availabilityReason) { this.availabilityReason = availabilityReason; }
    }

    public static class PublicRegistrationRequest {
        @NotNull(message = "Ticket category is required")
        private Long ticketCategoryId;

        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 150)
        private String participantName;

        @NotBlank(message = "Email is required")
        @Email(message = "Please enter a valid email address")
        private String participantEmail;

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+]?[0-9\\s()-]{7,20}$", message = "Please enter a valid phone number")
        private String participantPhone;

        private Map<Long, String> answers;

        public Long getTicketCategoryId() { return ticketCategoryId; }
        public void setTicketCategoryId(Long ticketCategoryId) { this.ticketCategoryId = ticketCategoryId; }
        public String getParticipantName() { return participantName; }
        public void setParticipantName(String participantName) { this.participantName = participantName; }
        public String getParticipantEmail() { return participantEmail; }
        public void setParticipantEmail(String participantEmail) { this.participantEmail = participantEmail; }
        public String getParticipantPhone() { return participantPhone; }
        public void setParticipantPhone(String participantPhone) { this.participantPhone = participantPhone; }
        public Map<Long, String> getAnswers() { return answers; }
        public void setAnswers(Map<Long, String> answers) { this.answers = answers; }
    }

    public static class RegistrationAnswerDto {
        private Long fieldId;
        private String fieldLabel;
        private String fieldType;
        private String answerValue;

        public Long getFieldId() { return fieldId; }
        public void setFieldId(Long fieldId) { this.fieldId = fieldId; }
        public String getFieldLabel() { return fieldLabel; }
        public void setFieldLabel(String fieldLabel) { this.fieldLabel = fieldLabel; }
        public String getFieldType() { return fieldType; }
        public void setFieldType(String fieldType) { this.fieldType = fieldType; }
        public String getAnswerValue() { return answerValue; }
        public void setAnswerValue(String answerValue) { this.answerValue = answerValue; }
    }

    public static class RegistrationResponse {
        private Long id;
        private String registrationCode;
        private Long eventId;
        private String eventTitle;
        private String eventSlug;
        private Long ticketCategoryId;
        private String ticketCategoryName;
        private String participantName;
        private String participantEmail;
        private String participantPhone;
        private RegistrationStatus status;
        private LocalDateTime registeredAt;
        private boolean emailNotificationSent;
        private List<RegistrationAnswerDto> answers;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getRegistrationCode() { return registrationCode; }
        public void setRegistrationCode(String registrationCode) { this.registrationCode = registrationCode; }
        public Long getEventId() { return eventId; }
        public void setEventId(Long eventId) { this.eventId = eventId; }
        public String getEventTitle() { return eventTitle; }
        public void setEventTitle(String eventTitle) { this.eventTitle = eventTitle; }
        public String getEventSlug() { return eventSlug; }
        public void setEventSlug(String eventSlug) { this.eventSlug = eventSlug; }
        public Long getTicketCategoryId() { return ticketCategoryId; }
        public void setTicketCategoryId(Long ticketCategoryId) { this.ticketCategoryId = ticketCategoryId; }
        public String getTicketCategoryName() { return ticketCategoryName; }
        public void setTicketCategoryName(String ticketCategoryName) { this.ticketCategoryName = ticketCategoryName; }
        public String getParticipantName() { return participantName; }
        public void setParticipantName(String participantName) { this.participantName = participantName; }
        public String getParticipantEmail() { return participantEmail; }
        public void setParticipantEmail(String participantEmail) { this.participantEmail = participantEmail; }
        public String getParticipantPhone() { return participantPhone; }
        public void setParticipantPhone(String participantPhone) { this.participantPhone = participantPhone; }
        public RegistrationStatus getStatus() { return status; }
        public void setStatus(RegistrationStatus status) { this.status = status; }
        public LocalDateTime getRegisteredAt() { return registeredAt; }
        public void setRegisteredAt(LocalDateTime registeredAt) { this.registeredAt = registeredAt; }
        public boolean isEmailNotificationSent() { return emailNotificationSent; }
        public void setEmailNotificationSent(boolean emailNotificationSent) { this.emailNotificationSent = emailNotificationSent; }
        public List<RegistrationAnswerDto> getAnswers() { return answers; }
        public void setAnswers(List<RegistrationAnswerDto> answers) { this.answers = answers; }
    }

    public static class PublicEventDetailResponse {
        private EventDtos.EventResponse event;
        private LandingPageDtos.LandingPageResponse landingPage;
        private List<TicketCategoryResponse> ticketCategories;
        private List<RegistrationFieldResponse> registrationFields;
        private boolean registrationOpen;
        private String registrationClosedReason;

        public EventDtos.EventResponse getEvent() { return event; }
        public void setEvent(EventDtos.EventResponse event) { this.event = event; }
        public LandingPageDtos.LandingPageResponse getLandingPage() { return landingPage; }
        public void setLandingPage(LandingPageDtos.LandingPageResponse landingPage) { this.landingPage = landingPage; }
        public List<TicketCategoryResponse> getTicketCategories() { return ticketCategories; }
        public void setTicketCategories(List<TicketCategoryResponse> ticketCategories) { this.ticketCategories = ticketCategories; }
        public List<RegistrationFieldResponse> getRegistrationFields() { return registrationFields; }
        public void setRegistrationFields(List<RegistrationFieldResponse> registrationFields) { this.registrationFields = registrationFields; }
        public boolean isRegistrationOpen() { return registrationOpen; }
        public void setRegistrationOpen(boolean registrationOpen) { this.registrationOpen = registrationOpen; }
        public String getRegistrationClosedReason() { return registrationClosedReason; }
        public void setRegistrationClosedReason(String registrationClosedReason) { this.registrationClosedReason = registrationClosedReason; }
    }
}

package com.eventplatform.service;

import com.eventplatform.entity.Event;
import com.eventplatform.entity.Registration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final boolean mailEnabled;
    private final String mailFrom;
    private final String mailHost;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.mail.enabled:false}") boolean mailEnabled,
            @Value("${app.mail.from:noreply@eventplatform.local}") String mailFrom,
            @Value("${spring.mail.host:localhost}") String mailHost) {
        this.mailSender = mailSender;
        this.mailEnabled = mailEnabled;
        this.mailFrom = mailFrom;
        this.mailHost = mailHost;
    }

    public boolean sendRegistrationConfirmation(Registration registration) {
        if (!mailEnabled || !StringUtils.hasText(mailHost)) {
            log.info("Email notification skipped (MAIL_ENABLED=false) for registration {}",
                    registration.getRegistrationCode());
            return false;
        }

        try {
            Event event = registration.getEvent();
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailFrom);
            message.setTo(registration.getParticipantEmail());
            message.setSubject("Registration Confirmed: " + event.getTitle() + " [" + registration.getRegistrationCode() + "]");

            StringBuilder body = new StringBuilder();
            body.append("Hello ").append(registration.getParticipantName()).append(",\n\n");
            body.append("Your registration is confirmed!\n\n");
            body.append("Registration ID: ").append(registration.getRegistrationCode()).append("\n");
            body.append("Event: ").append(event.getTitle()).append("\n");
            body.append("Date: ").append(event.getEventDate()).append(" (")
                .append(event.getStartTime()).append(" - ").append(event.getEndTime()).append(")\n");
            body.append("Ticket Category: ").append(registration.getTicketCategory().getName()).append("\n");
            body.append("Event Type: ").append(event.getEventType()).append("\n");
            if (StringUtils.hasText(event.getVenue())) {
                body.append("Venue: ").append(event.getVenue()).append("\n");
            }
            if (StringUtils.hasText(event.getOnlineMeetingLink())) {
                body.append("Meeting Link: ").append(event.getOnlineMeetingLink()).append("\n");
            }
            body.append("\nOrganized by: ").append(event.getOrganizerName()).append("\n");
            body.append("Contact: ").append(event.getContactEmail()).append("\n\n");
            body.append("Thank you for registering!");

            message.setText(body.toString());
            mailSender.send(message);
            return true;
        } catch (Exception ex) {
            log.warn("Failed to send confirmation email for registration {}: {}",
                    registration.getRegistrationCode(), ex.getMessage());
            return false;
        }
    }
}

package com.eventplatform;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EventPlatformEndToEndTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullEndToEndWorkflowsAndSecurityVerification() throws Exception {
        // 1. Organization Signup (Org A & Org B)
        MvcResult signupARes = mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Addon Tech Guild",
                                "email", "guild@addon.local",
                                "phone", "+91 9876543210",
                                "password", "Secret123!",
                                "description", "Developer community"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.organization.passwordHash").doesNotExist())
                .andReturn();

        String tokenA = objectMapper.readTree(signupARes.getResponse().getContentAsString()).get("token").asText();
        long orgAId = objectMapper.readTree(signupARes.getResponse().getContentAsString()).get("organization").get("id").asLong();

        // Duplicate email check
        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Duplicate Org",
                                "email", "guild@addon.local",
                                "phone", "+91 9876543211",
                                "password", "Secret123!"
                        ))))
                .andExpect(status().isConflict());

        // Org B signup
        MvcResult signupBRes = mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Other Org",
                                "email", "other@org.local",
                                "phone", "+91 9123456789",
                                "password", "Secret123!"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String tokenB = objectMapper.readTree(signupBRes.getResponse().getContentAsString()).get("token").asText();

        // 2. Organization Login
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "guild@addon.local",
                                "password", "Secret123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());

        // 3. Invalid Login
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "guild@addon.local",
                                "password", "WrongPassword!"
                        ))))
                .andExpect(status().isUnauthorized());

        // 4. Create an Event
        MvcResult createEventRes = mockMvc.perform(post("/api/events")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.ofEntries(
                                Map.entry("title", "TechFest 2027"),
                                Map.entry("slug", "techfest-2027"),
                                Map.entry("description", "Annual flagship engineering & AI conference"),
                                Map.entry("category", "Technology & AI"),
                                Map.entry("eventDate", "2027-05-20"),
                                Map.entry("startTime", "09:30"),
                                Map.entry("endTime", "17:30"),
                                Map.entry("eventType", "OFFLINE"),
                                Map.entry("venue", "Addon Convention Center"),
                                Map.entry("locationAddress", "100 Innovation Drive"),
                                Map.entry("organizerName", "Addon Tech Guild"),
                                Map.entry("contactEmail", "guild@addon.local"),
                                Map.entry("maxCapacity", 2)
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("techfest-2027"))
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andReturn();

        long eventId = objectMapper.readTree(createEventRes.getResponse().getContentAsString()).get("id").asLong();

        // 16. Verify Org B cannot access or edit Org A's event
        mockMvc.perform(get("/api/events/" + eventId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/events/" + eventId + "/publish")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // 5. Edit Event
        mockMvc.perform(put("/api/events/" + eventId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.ofEntries(
                                Map.entry("title", "TechFest 2027 Updated"),
                                Map.entry("slug", "techfest-2027"),
                                Map.entry("description", "Annual flagship engineering & AI conference updated"),
                                Map.entry("category", "Technology & AI"),
                                Map.entry("eventDate", "2027-05-20"),
                                Map.entry("startTime", "09:30"),
                                Map.entry("endTime", "18:00"),
                                Map.entry("eventType", "OFFLINE"),
                                Map.entry("venue", "Addon Convention Center"),
                                Map.entry("organizerName", "Addon Tech Guild"),
                                Map.entry("contactEmail", "guild@addon.local"),
                                Map.entry("maxCapacity", 2)
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("TechFest 2027 Updated"));

        // 6. Create/Update Landing Page + Add/Reorder Sections
        mockMvc.perform(put("/api/events/" + eventId + "/landing-page")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "templateName", "MODERN_SAAS",
                                "heroHeading", "Welcome to TechFest 2027",
                                "heroSubheading", "Join 500+ builders and innovators",
                                "highlights", List.of("Free Admission", "Keynotes", "Networking"),
                                "primaryColor", "#4F46E5",
                                "secondaryColor", "#0EA5E9",
                                "fontFamily", "Poppins"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.heroHeading").value("Welcome to TechFest 2027"));

        MvcResult addSecRes = mockMvc.perform(post("/api/events/" + eventId + "/landing-page/sections")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sectionType", "SPEAKERS",
                                "title", "Featured Speakers",
                                "subtitle", "Industry experts",
                                "visible", true,
                                "content", Map.of("items", List.of(Map.of("name", "Dr. Ada", "role", "CTO")))
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long speakerSectionId = objectMapper.readTree(addSecRes.getResponse().getContentAsString()).get("id").asLong();

        // Get landing page sections and reorder (move new section to top)
        MvcResult lpRes = mockMvc.perform(get("/api/events/" + eventId + "/landing-page")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode sectionsNode = objectMapper.readTree(lpRes.getResponse().getContentAsString()).get("sections");
        assertTrue(sectionsNode.size() >= 3);
        List<Long> reversedIds = new java.util.ArrayList<>();
        for (int i = sectionsNode.size() - 1; i >= 0; i--) {
            reversedIds.add(sectionsNode.get(i).get("id").asLong());
        }
        mockMvc.perform(put("/api/events/" + eventId + "/landing-page/sections/reorder")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("sectionIds", reversedIds))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(speakerSectionId));

        // 7. Configure Dynamic Registration Fields
        MvcResult fieldRes = mockMvc.perform(post("/api/events/" + eventId + "/form-fields")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "label", "T-Shirt Size",
                                "fieldType", "DROPDOWN",
                                "required", true,
                                "options", List.of("S", "M", "L", "XL")
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long tshirtFieldId = objectMapper.readTree(fieldRes.getResponse().getContentAsString()).get("id").asLong();

        // 8. Create Ticket Categories (Open pass capacity=2, Expired pass)
        LocalDateTime now = LocalDateTime.now();
        MvcResult openTicketRes = mockMvc.perform(post("/api/events/" + eventId + "/tickets")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "General Pass",
                                "description", "Free general admission",
                                "totalQuantity", 2,
                                "registrationStartDate", now.minusDays(1).toString(),
                                "registrationEndDate", now.plusDays(30).toString(),
                                "active", true
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long openTicketId = objectMapper.readTree(openTicketRes.getResponse().getContentAsString()).get("id").asLong();

        MvcResult expiredTicketRes = mockMvc.perform(post("/api/events/" + eventId + "/tickets")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Early Bird",
                                "description", "Expired window",
                                "totalQuantity", 5,
                                "registrationStartDate", now.minusDays(10).toString(),
                                "registrationEndDate", now.minusDays(1).toString(),
                                "active", true
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long expiredTicketId = objectMapper.readTree(expiredTicketRes.getResponse().getContentAsString()).get("id").asLong();

        // Unpublished event must NOT be accessible publicly
        mockMvc.perform(get("/api/public/events/techfest-2027"))
                .andExpect(status().isNotFound());

        // 9. Publish Event
        mockMvc.perform(post("/api/events/" + eventId + "/publish")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PUBLISHED"));

        // 10. Access Public Event Page without login
        mockMvc.perform(get("/api/public/events/techfest-2027"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.event.title").value("TechFest 2027 Updated"))
                .andExpect(jsonPath("$.landingPage.heroHeading").value("Welcome to TechFest 2027"))
                .andExpect(jsonPath("$.registrationFields", hasSize(1)))
                .andExpect(jsonPath("$.ticketCategories", hasSize(2)));

        // 13. Prevent registration after closing date (expired ticket)
        mockMvc.perform(post("/api/public/events/techfest-2027/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "ticketCategoryId", expiredTicketId,
                                "participantName", "Late User",
                                "participantEmail", "late@example.com",
                                "participantPhone", "+91 9000000001",
                                "answers", Map.of(String.valueOf(tshirtFieldId), "M")
                        ))))
                .andExpect(status().isBadRequest());

        // Validation check: missing required dynamic field
        mockMvc.perform(post("/api/public/events/techfest-2027/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "ticketCategoryId", openTicketId,
                                "participantName", "Alice",
                                "participantEmail", "alice@example.com",
                                "participantPhone", "+91 9000000002",
                                "answers", Map.of()
                        ))))
                .andExpect(status().isBadRequest());

        // 11. Register 2 participants successfully (fills capacity=2)
        mockMvc.perform(post("/api/public/events/techfest-2027/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "ticketCategoryId", openTicketId,
                                "participantName", "Alice Johnson",
                                "participantEmail", "alice@example.com",
                                "participantPhone", "+91 9000000002",
                                "answers", Map.of(String.valueOf(tshirtFieldId), "M")
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.registrationCode").isNotEmpty())
                .andExpect(jsonPath("$.ticketCategoryName").value("General Pass"));

        mockMvc.perform(post("/api/public/events/techfest-2027/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "ticketCategoryId", openTicketId,
                                "participantName", "Bob Smith",
                                "participantEmail", "bob@example.com",
                                "participantPhone", "+91 9000000003",
                                "answers", Map.of(String.valueOf(tshirtFieldId), "L")
                        ))))
                .andExpect(status().isCreated());

        // 12. Prevent registration after capacity is full
        mockMvc.perform(post("/api/public/events/techfest-2027/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "ticketCategoryId", openTicketId,
                                "participantName", "Charlie Overflow",
                                "participantEmail", "charlie@example.com",
                                "participantPhone", "+91 9000000004",
                                "answers", Map.of(String.valueOf(tshirtFieldId), "XL")
                        ))))
                .andExpect(status().is4xxClientError());

        // 14. View & Search Participants in Org Dashboard
        mockMvc.perform(get("/api/events/" + eventId + "/participants")
                        .param("search", "Alice")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].participantEmail").value("alice@example.com"));

        // 15. Export Participants to CSV
        MvcResult csvRes = mockMvc.perform(get("/api/events/" + eventId + "/participants/export")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andReturn();
        String csvContent = csvRes.getResponse().getContentAsString();
        assertTrue(csvContent.contains("Alice Johnson"));
        assertTrue(csvContent.contains("Bob Smith"));
        assertTrue(csvContent.contains("T-Shirt Size"));

        // 17. Verify Admin Authorization & Controls
        // Org token must NOT access admin endpoints
        mockMvc.perform(get("/api/admin/organizations")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isForbidden());

        // Admin login
        MvcResult adminLoginRes = mockMvc.perform(post("/api/admin/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@testplatform.local",
                                "password", "AdminTestPassword123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ROLE_ADMIN"))
                .andReturn();
        String adminToken = objectMapper.readTree(adminLoginRes.getResponse().getContentAsString()).get("token").asText();

        // Admin views all orgs & takes down event
        mockMvc.perform(get("/api/admin/organizations")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))));

        mockMvc.perform(patch("/api/admin/events/" + eventId + "/take-down")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("TAKEN_DOWN"));

        // Taken down event is no longer public
        mockMvc.perform(get("/api/public/events/techfest-2027"))
                .andExpect(status().isNotFound());

        // Admin deactivates Org A -> Org A can no longer access dashboard
        mockMvc.perform(patch("/api/admin/organizations/" + orgAId + "/deactivate")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        mockMvc.perform(get("/api/events")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isUnauthorized());
    }
}

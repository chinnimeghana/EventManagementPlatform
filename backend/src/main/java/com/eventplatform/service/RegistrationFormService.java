package com.eventplatform.service;

import com.eventplatform.dto.RegistrationDtos.RegistrationFieldRequest;
import com.eventplatform.dto.RegistrationDtos.RegistrationFieldResponse;
import com.eventplatform.entity.Event;
import com.eventplatform.entity.FieldType;
import com.eventplatform.entity.RegistrationField;
import com.eventplatform.exception.BadRequestException;
import com.eventplatform.exception.ResourceNotFoundException;
import com.eventplatform.repository.RegistrationAnswerRepository;
import com.eventplatform.repository.RegistrationFieldRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class RegistrationFormService {

    private final RegistrationFieldRepository registrationFieldRepository;
    private final RegistrationAnswerRepository registrationAnswerRepository;
    private final EventService eventService;
    private final ObjectMapper objectMapper;

    public RegistrationFormService(
            RegistrationFieldRepository registrationFieldRepository,
            RegistrationAnswerRepository registrationAnswerRepository,
            EventService eventService,
            ObjectMapper objectMapper) {
        this.registrationFieldRepository = registrationFieldRepository;
        this.registrationAnswerRepository = registrationAnswerRepository;
        this.eventService = eventService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<RegistrationFieldResponse> getFields(Long orgId, Long eventId) {
        eventService.findOwnedEvent(orgId, eventId);
        return registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(eventId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public RegistrationFieldResponse addField(Long orgId, Long eventId, RegistrationFieldRequest request) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        List<String> cleanOptions = validateAndCleanOptions(request.getFieldType(), request.getOptions());

        List<RegistrationField> existing = registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(eventId);
        int nextOrder = existing.isEmpty() ? 0 : existing.get(existing.size() - 1).getDisplayOrder() + 1;

        RegistrationField field = new RegistrationField();
        field.setEvent(event);
        field.setFieldKey(generateUniqueFieldKey(eventId, request.getLabel()));
        field.setLabel(request.getLabel().trim());
        field.setFieldType(request.getFieldType());
        field.setPlaceholder(trimToNull(request.getPlaceholder()));
        field.setRequired(request.isRequired());
        field.setOptionsJson(serializeOptions(cleanOptions));
        field.setDisplayOrder(nextOrder);

        return toResponse(registrationFieldRepository.save(field));
    }

    @Transactional
    public RegistrationFieldResponse updateField(Long orgId, Long eventId, Long fieldId, RegistrationFieldRequest request) {
        eventService.findOwnedEvent(orgId, eventId);
        RegistrationField field = registrationFieldRepository.findByIdAndEventId(fieldId, eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration field not found."));

        List<String> cleanOptions = validateAndCleanOptions(request.getFieldType(), request.getOptions());

        field.setLabel(request.getLabel().trim());
        field.setFieldType(request.getFieldType());
        field.setPlaceholder(trimToNull(request.getPlaceholder()));
        field.setRequired(request.isRequired());
        field.setOptionsJson(serializeOptions(cleanOptions));

        return toResponse(registrationFieldRepository.save(field));
    }

    @Transactional
    public void deleteField(Long orgId, Long eventId, Long fieldId) {
        eventService.findOwnedEvent(orgId, eventId);
        RegistrationField field = registrationFieldRepository.findByIdAndEventId(fieldId, eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration field not found."));

        registrationAnswerRepository.detachField(fieldId);
        registrationFieldRepository.delete(field);
        registrationFieldRepository.flush();

        List<RegistrationField> remaining = registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(eventId);
        for (int i = 0; i < remaining.size(); i++) {
            remaining.get(i).setDisplayOrder(i);
        }
        registrationFieldRepository.saveAll(remaining);
    }

    @Transactional
    public List<RegistrationFieldResponse> reorderFields(Long orgId, Long eventId, List<Long> fieldIds) {
        eventService.findOwnedEvent(orgId, eventId);
        List<RegistrationField> existing = registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(eventId);

        if (fieldIds == null || fieldIds.size() != existing.size()) {
            throw new BadRequestException("Field reorder list must include all fields.");
        }

        Map<Long, RegistrationField> byId = existing.stream()
                .collect(Collectors.toMap(RegistrationField::getId, Function.identity()));

        Set<Long> seen = new HashSet<>();
        for (int i = 0; i < fieldIds.size(); i++) {
            Long id = fieldIds.get(i);
            RegistrationField field = byId.get(id);
            if (field == null || !seen.add(id)) {
                throw new BadRequestException("Invalid field IDs for reordering.");
            }
            field.setDisplayOrder(i);
        }

        registrationFieldRepository.saveAll(existing);
        return registrationFieldRepository.findByEventIdOrderByDisplayOrderAsc(eventId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public RegistrationFieldResponse toResponse(RegistrationField field) {
        RegistrationFieldResponse dto = new RegistrationFieldResponse();
        dto.setId(field.getId());
        dto.setFieldKey(field.getFieldKey());
        dto.setLabel(field.getLabel());
        dto.setFieldType(field.getFieldType());
        dto.setPlaceholder(field.getPlaceholder());
        dto.setRequired(field.isRequired());
        dto.setOptions(parseOptions(field.getOptionsJson()));
        dto.setDisplayOrder(field.getDisplayOrder());
        return dto;
    }

    private List<String> validateAndCleanOptions(FieldType type, List<String> options) {
        boolean requiresOptions = type == FieldType.DROPDOWN || type == FieldType.RADIO || type == FieldType.CHECKBOX;
        if (!requiresOptions) {
            return Collections.emptyList();
        }
        List<String> cleaned = options == null ? Collections.emptyList() : options.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
        if (cleaned.isEmpty()) {
            throw new BadRequestException("Please provide at least one option for " + type.name() + " fields.");
        }
        return cleaned;
    }

    private String generateUniqueFieldKey(Long eventId, String label) {
        String base = label.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "_")
                .replaceAll("^_+|_+$", "");
        if (base.isEmpty()) {
            base = "field";
        }
        if (base.length() > 75) {
            base = base.substring(0, 75);
        }
        String candidate = base;
        int suffix = 2;
        while (registrationFieldRepository.existsByEventIdAndFieldKey(eventId, candidate)) {
            candidate = base + "_" + suffix;
            suffix++;
        }
        return candidate;
    }

    private String serializeOptions(List<String> options) {
        try {
            return objectMapper.writeValueAsString(options);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private List<String> parseOptions(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

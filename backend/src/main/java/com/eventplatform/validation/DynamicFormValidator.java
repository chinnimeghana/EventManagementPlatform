package com.eventplatform.validation;

import com.eventplatform.entity.FieldType;
import com.eventplatform.entity.RegistrationField;
import com.eventplatform.exception.BadRequestException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Component
public class DynamicFormValidator {

    private final ObjectMapper objectMapper;

    public DynamicFormValidator(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public void validateAnswers(List<RegistrationField> fields, Map<Long, String> answersByFieldId) {
        Map<Long, String> submitted = answersByFieldId == null ? Collections.emptyMap() : answersByFieldId;

        for (RegistrationField field : fields) {
            String rawValue = submitted.get(field.getId());
            String value = rawValue == null ? "" : rawValue.trim();

            if (field.isRequired() && value.isEmpty()) {
                throw new BadRequestException("Field '" + field.getLabel() + "' is required.");
            }

            if (value.isEmpty()) {
                continue;
            }

            validateFieldFormat(field, value);
        }
    }

    private void validateFieldFormat(RegistrationField field, String value) {
        FieldType type = field.getFieldType();
        switch (type) {
            case EMAIL -> {
                if (!ValidationConstants.EMAIL_PATTERN.matcher(value).matches()) {
                    throw new BadRequestException("Field '" + field.getLabel() + "' must be a valid email address.");
                }
            }
            case PHONE -> {
                if (!ValidationConstants.PHONE_PATTERN.matcher(value).matches()) {
                    throw new BadRequestException("Field '" + field.getLabel() + "' must be a valid phone number.");
                }
            }
            case NUMBER -> {
                try {
                    Double.parseDouble(value);
                } catch (NumberFormatException ex) {
                    throw new BadRequestException("Field '" + field.getLabel() + "' must be a valid number.");
                }
            }
            case DATE -> {
                try {
                    LocalDate.parse(value);
                } catch (DateTimeParseException ex) {
                    throw new BadRequestException("Field '" + field.getLabel() + "' must be a valid date (YYYY-MM-DD).");
                }
            }
            case DROPDOWN, RADIO -> {
                List<String> options = parseOptions(field.getOptionsJson());
                if (!options.isEmpty() && !options.contains(value)) {
                    throw new BadRequestException("Invalid selection for field '" + field.getLabel() + "'.");
                }
            }
            case CHECKBOX -> {
                List<String> options = parseOptions(field.getOptionsJson());
                if (!options.isEmpty()) {
                    String[] selected = value.split(",");
                    for (String item : selected) {
                        String trimmed = item.trim();
                        if (!trimmed.isEmpty() && !options.contains(trimmed)) {
                            throw new BadRequestException("Invalid checkbox option '" + trimmed + "' for field '" + field.getLabel() + "'.");
                        }
                    }
                }
            }
            case SHORT_TEXT, LONG_TEXT -> {
                if (type == FieldType.SHORT_TEXT && value.length() > 500) {
                    throw new BadRequestException("Field '" + field.getLabel() + "' cannot exceed 500 characters.");
                }
            }
        }
    }

    public List<String> parseOptions(String optionsJson) {
        if (optionsJson == null || optionsJson.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(optionsJson, new TypeReference<List<String>>() {});
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }
}

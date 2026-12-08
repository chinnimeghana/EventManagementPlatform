package com.eventplatform.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "registration_answers",
    indexes = {
        @Index(name = "idx_answer_reg", columnList = "registration_id")
    }
)
public class RegistrationAnswer extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "registration_id", nullable = false)
    private Registration registration;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registration_field_id")
    private RegistrationField registrationField;

    @Column(name = "field_label_snapshot", nullable = false, length = 200)
    private String fieldLabelSnapshot;

    @Column(name = "field_type_snapshot", nullable = false, length = 30)
    private String fieldTypeSnapshot;

    @Column(name = "answer_value", columnDefinition = "TEXT")
    private String answerValue;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Registration getRegistration() {
        return registration;
    }

    public void setRegistration(Registration registration) {
        this.registration = registration;
    }

    public RegistrationField getRegistrationField() {
        return registrationField;
    }

    public void setRegistrationField(RegistrationField registrationField) {
        this.registrationField = registrationField;
    }

    public String getFieldLabelSnapshot() {
        return fieldLabelSnapshot;
    }

    public void setFieldLabelSnapshot(String fieldLabelSnapshot) {
        this.fieldLabelSnapshot = fieldLabelSnapshot;
    }

    public String getFieldTypeSnapshot() {
        return fieldTypeSnapshot;
    }

    public void setFieldTypeSnapshot(String fieldTypeSnapshot) {
        this.fieldTypeSnapshot = fieldTypeSnapshot;
    }

    public String getAnswerValue() {
        return answerValue;
    }

    public void setAnswerValue(String answerValue) {
        this.answerValue = answerValue;
    }
}

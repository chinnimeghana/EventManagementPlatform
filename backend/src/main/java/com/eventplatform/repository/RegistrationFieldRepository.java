package com.eventplatform.repository;

import com.eventplatform.entity.RegistrationField;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RegistrationFieldRepository extends JpaRepository<RegistrationField, Long> {
    List<RegistrationField> findByEventIdOrderByDisplayOrderAsc(Long eventId);
    Optional<RegistrationField> findByIdAndEventId(Long id, Long eventId);
    boolean existsByEventIdAndFieldKey(Long eventId, String fieldKey);
}

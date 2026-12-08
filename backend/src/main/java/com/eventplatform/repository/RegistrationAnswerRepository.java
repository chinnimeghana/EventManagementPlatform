package com.eventplatform.repository;

import com.eventplatform.entity.RegistrationAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RegistrationAnswerRepository extends JpaRepository<RegistrationAnswer, Long> {

    List<RegistrationAnswer> findByRegistrationId(Long registrationId);

    @Modifying
    @Query("UPDATE RegistrationAnswer ra SET ra.registrationField = null WHERE ra.registrationField.id = :fieldId")
    void detachField(@Param("fieldId") Long fieldId);
}

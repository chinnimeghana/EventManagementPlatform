package com.eventplatform.repository;

import com.eventplatform.entity.Registration;
import com.eventplatform.entity.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    List<Registration> findByEventIdOrderByRegisteredAtDesc(Long eventId);

    Optional<Registration> findByRegistrationCode(String registrationCode);

    long countByEventIdAndStatus(Long eventId, RegistrationStatus status);

    long countByEventOrganizationIdAndStatus(Long organizationId, RegistrationStatus status);

    long countByStatus(RegistrationStatus status);

    List<Registration> findTop10ByEventOrganizationIdOrderByRegisteredAtDesc(Long organizationId);

    @Query("""
        SELECT DISTINCT r FROM Registration r
        LEFT JOIN FETCH r.ticketCategory tc
        WHERE r.event.id = :eventId
          AND (:ticketCategoryId IS NULL OR tc.id = :ticketCategoryId)
          AND (:fromDate IS NULL OR r.registeredAt >= :fromDate)
          AND (:toDate IS NULL OR r.registeredAt <= :toDate)
          AND (
              :search IS NULL OR :search = '' OR
              LOWER(r.participantName) LIKE LOWER(CONCAT('%', :search, '%')) OR
              LOWER(r.participantEmail) LIKE LOWER(CONCAT('%', :search, '%')) OR
              LOWER(r.participantPhone) LIKE LOWER(CONCAT('%', :search, '%')) OR
              LOWER(r.registrationCode) LIKE LOWER(CONCAT('%', :search, '%'))
          )
        ORDER BY r.registeredAt DESC
        """)
    List<Registration> searchParticipants(
            @Param("eventId") Long eventId,
            @Param("search") String search,
            @Param("ticketCategoryId") Long ticketCategoryId,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate
    );
}

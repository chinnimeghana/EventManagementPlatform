package com.eventplatform.repository;

import com.eventplatform.entity.Event;
import com.eventplatform.entity.EventStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    Optional<Event> findByIdAndOrganizationId(Long id, Long organizationId);

    Optional<Event> findBySlug(String slug);

    boolean existsBySlug(String slug);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Event e WHERE e.id = :id")
    Optional<Event> findByIdWithLock(@Param("id") Long id);

    long countByOrganizationId(Long organizationId);

    long countByOrganizationIdAndStatus(Long organizationId, EventStatus status);

    long countByOrganizationIdAndEventDateGreaterThanEqualAndStatusNot(
            Long organizationId, LocalDate date, EventStatus status);

    long countByOrganizationIdAndEventDateLessThan(Long organizationId, LocalDate date);

    List<Event> findAllByOrderByCreatedAtDesc();
}

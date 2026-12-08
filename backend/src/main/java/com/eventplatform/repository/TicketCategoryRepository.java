package com.eventplatform.repository;

import com.eventplatform.entity.TicketCategory;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TicketCategoryRepository extends JpaRepository<TicketCategory, Long> {

    List<TicketCategory> findByEventIdOrderByIdAsc(Long eventId);

    Optional<TicketCategory> findByIdAndEventId(Long id, Long eventId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT tc FROM TicketCategory tc WHERE tc.id = :id AND tc.event.id = :eventId")
    Optional<TicketCategory> findByIdAndEventIdWithLock(@Param("id") Long id, @Param("eventId") Long eventId);

    @Query("SELECT COALESCE(SUM(tc.bookedQuantity), 0) FROM TicketCategory tc WHERE tc.event.id = :eventId")
    int sumBookedQuantityByEventId(@Param("eventId") Long eventId);
}

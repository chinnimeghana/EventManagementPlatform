package com.eventplatform.repository;

import com.eventplatform.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<Organization> findAllByOrderByCreatedAtDesc();
}

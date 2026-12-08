package com.eventplatform.repository;

import com.eventplatform.entity.PageSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PageSectionRepository extends JpaRepository<PageSection, Long> {
    List<PageSection> findByLandingPageIdOrderByDisplayOrderAsc(Long landingPageId);
    Optional<PageSection> findByIdAndLandingPageId(Long id, Long landingPageId);
}

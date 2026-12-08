package com.eventplatform.service;

import com.eventplatform.dto.LandingPageDtos.*;
import com.eventplatform.entity.Event;
import com.eventplatform.entity.LandingPage;
import com.eventplatform.entity.PageSection;
import com.eventplatform.exception.BadRequestException;
import com.eventplatform.exception.ResourceNotFoundException;
import com.eventplatform.repository.LandingPageRepository;
import com.eventplatform.repository.PageSectionRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class LandingPageService {

    private final LandingPageRepository landingPageRepository;
    private final PageSectionRepository pageSectionRepository;
    private final EventService eventService;
    private final ObjectMapper objectMapper;

    public LandingPageService(
            LandingPageRepository landingPageRepository,
            PageSectionRepository pageSectionRepository,
            EventService eventService,
            ObjectMapper objectMapper) {
        this.landingPageRepository = landingPageRepository;
        this.pageSectionRepository = pageSectionRepository;
        this.eventService = eventService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public LandingPageResponse getLandingPage(Long orgId, Long eventId) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        LandingPage lp = getOrThrow(event.getId());
        return toResponse(lp);
    }

    @Transactional
    public LandingPageResponse updateLandingPage(Long orgId, Long eventId, LandingPageRequest request) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        LandingPage lp = landingPageRepository.findByEventId(event.getId())
                .orElseGet(() -> {
                    LandingPage created = new LandingPage();
                    created.setEvent(event);
                    return created;
                });

        lp.setTemplateName(nonBlankOrDefault(request.getTemplateName(), "MODERN_SAAS"));
        lp.setHeroHeading(request.getHeroHeading().trim());
        lp.setHeroSubheading(trimToNull(request.getHeroSubheading()));
        lp.setAboutHeading(trimToNull(request.getAboutHeading()));
        lp.setAboutContent(trimToNull(request.getAboutContent()));
        lp.setBannerUrl(trimToNull(request.getBannerUrl()));
        lp.setPrimaryColor(nonBlankOrDefault(request.getPrimaryColor(), "#4F46E5"));
        lp.setSecondaryColor(nonBlankOrDefault(request.getSecondaryColor(), "#0EA5E9"));
        lp.setBackgroundColor(nonBlankOrDefault(request.getBackgroundColor(), "#F8FAFC"));
        lp.setFontFamily(nonBlankOrDefault(request.getFontFamily(), "Inter"));
        lp.setButtonStyle(nonBlankOrDefault(request.getButtonStyle(), "ROUNDED"));
        lp.setShowHeroCta(request.isShowHeroCta());

        try {
            List<String> highlights = request.getHighlights() == null ? Collections.emptyList() : request.getHighlights();
            lp.setHighlightsJson(objectMapper.writeValueAsString(highlights));
            List<String> gallery = request.getGalleryImages() == null ? Collections.emptyList() : request.getGalleryImages();
            lp.setGalleryImagesJson(objectMapper.writeValueAsString(gallery));
        } catch (Exception ex) {
            throw new BadRequestException("Invalid highlights or gallery images data.");
        }

        LandingPage saved = landingPageRepository.save(lp);
        return toResponse(saved);
    }

    @Transactional
    public PageSectionResponse addSection(Long orgId, Long eventId, PageSectionRequest request) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        LandingPage lp = getOrThrow(event.getId());
        List<PageSection> existing = pageSectionRepository.findByLandingPageIdOrderByDisplayOrderAsc(lp.getId());

        int nextOrder = existing.isEmpty()
                ? 0
                : existing.get(existing.size() - 1).getDisplayOrder() + 1;

        PageSection section = new PageSection();
        section.setLandingPage(lp);
        section.setSectionType(request.getSectionType());
        section.setTitle(request.getTitle().trim());
        section.setSubtitle(trimToNull(request.getSubtitle()));
        section.setContentJson(serializeContent(request.getContent()));
        section.setDisplayOrder(nextOrder);
        section.setVisible(request.isVisible());

        PageSection saved = pageSectionRepository.save(section);
        return toSectionResponse(saved);
    }

    @Transactional
    public PageSectionResponse updateSection(Long orgId, Long eventId, Long sectionId, PageSectionRequest request) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        LandingPage lp = getOrThrow(event.getId());
        PageSection section = pageSectionRepository.findByIdAndLandingPageId(sectionId, lp.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Page section not found."));

        section.setSectionType(request.getSectionType());
        section.setTitle(request.getTitle().trim());
        section.setSubtitle(trimToNull(request.getSubtitle()));
        section.setContentJson(serializeContent(request.getContent()));
        section.setVisible(request.isVisible());

        return toSectionResponse(pageSectionRepository.save(section));
    }

    @Transactional
    public void deleteSection(Long orgId, Long eventId, Long sectionId) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        LandingPage lp = getOrThrow(event.getId());
        PageSection section = pageSectionRepository.findByIdAndLandingPageId(sectionId, lp.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Page section not found."));

        pageSectionRepository.delete(section);
        pageSectionRepository.flush();

        List<PageSection> remaining = pageSectionRepository.findByLandingPageIdOrderByDisplayOrderAsc(lp.getId());
        for (int i = 0; i < remaining.size(); i++) {
            remaining.get(i).setDisplayOrder(i);
        }
        pageSectionRepository.saveAll(remaining);
    }

    @Transactional
    public List<PageSectionResponse> reorderSections(Long orgId, Long eventId, List<Long> sectionIds) {
        Event event = eventService.findOwnedEvent(orgId, eventId);
        LandingPage lp = getOrThrow(event.getId());
        List<PageSection> existing = pageSectionRepository.findByLandingPageIdOrderByDisplayOrderAsc(lp.getId());

        if (sectionIds == null || sectionIds.size() != existing.size()) {
            throw new BadRequestException("Section reorder list must include all existing sections.");
        }

        Map<Long, PageSection> byId = existing.stream()
                .collect(Collectors.toMap(PageSection::getId, Function.identity()));

        Set<Long> seen = new HashSet<>();
        for (int i = 0; i < sectionIds.size(); i++) {
            Long id = sectionIds.get(i);
            PageSection section = byId.get(id);
            if (section == null || !seen.add(id)) {
                throw new BadRequestException("Invalid section IDs provided for reordering.");
            }
            section.setDisplayOrder(i);
        }

        pageSectionRepository.saveAll(existing);
        return pageSectionRepository.findByLandingPageIdOrderByDisplayOrderAsc(lp.getId())
                .stream()
                .map(this::toSectionResponse)
                .toList();
    }

    public LandingPageResponse toResponse(LandingPage lp) {
        LandingPageResponse dto = new LandingPageResponse();
        dto.setId(lp.getId());
        dto.setEventId(lp.getEvent().getId());
        dto.setTemplateName(lp.getTemplateName());
        dto.setHeroHeading(lp.getHeroHeading());
        dto.setHeroSubheading(lp.getHeroSubheading());
        dto.setAboutHeading(lp.getAboutHeading());
        dto.setAboutContent(lp.getAboutContent());
        dto.setHighlights(parseStringList(lp.getHighlightsJson()));
        dto.setBannerUrl(lp.getBannerUrl());
        dto.setGalleryImages(parseStringList(lp.getGalleryImagesJson()));
        dto.setPrimaryColor(lp.getPrimaryColor());
        dto.setSecondaryColor(lp.getSecondaryColor());
        dto.setBackgroundColor(lp.getBackgroundColor());
        dto.setFontFamily(lp.getFontFamily());
        dto.setButtonStyle(lp.getButtonStyle());
        dto.setShowHeroCta(lp.isShowHeroCta());

        List<PageSection> sections = pageSectionRepository.findByLandingPageIdOrderByDisplayOrderAsc(lp.getId());
        dto.setSections(sections.stream().map(this::toSectionResponse).toList());
        return dto;
    }

    public PageSectionResponse toSectionResponse(PageSection section) {
        PageSectionResponse dto = new PageSectionResponse();
        dto.setId(section.getId());
        dto.setSectionType(section.getSectionType());
        dto.setTitle(section.getTitle());
        dto.setSubtitle(section.getSubtitle());
        dto.setContent(parseContent(section.getContentJson()));
        dto.setDisplayOrder(section.getDisplayOrder());
        dto.setVisible(section.isVisible());
        return dto;
    }

    private LandingPage getOrThrow(Long eventId) {
        return landingPageRepository.findByEventId(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Landing page configuration not found."));
    }

    private String serializeContent(Object content) {
        try {
            return objectMapper.writeValueAsString(content);
        } catch (Exception ex) {
            throw new BadRequestException("Invalid section content JSON.");
        }
    }

    private Object parseContent(String contentJson) {
        if (contentJson == null || contentJson.isBlank()) {
            return Collections.emptyMap();
        }
        try {
            return objectMapper.readValue(contentJson, Object.class);
        } catch (Exception ex) {
            return Collections.emptyMap();
        }
    }

    private List<String> parseStringList(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }

    private String nonBlankOrDefault(String value, String fallback) {
        if (value == null || value.trim().isEmpty()) {
            return fallback;
        }
        return value.trim();
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

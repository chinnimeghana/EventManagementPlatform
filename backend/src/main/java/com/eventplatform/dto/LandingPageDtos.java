package com.eventplatform.dto;

import com.eventplatform.entity.SectionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class LandingPageDtos {

    private LandingPageDtos() {}

    public static class LandingPageRequest {
        @Size(max = 60)
        private String templateName = "MODERN_SAAS";

        @NotBlank(message = "Hero heading is required")
        @Size(max = 255)
        private String heroHeading;

        @Size(max = 500)
        private String heroSubheading;

        @Size(max = 200)
        private String aboutHeading;

        private String aboutContent;

        private List<String> highlights;

        @Size(max = 500)
        private String bannerUrl;

        private List<String> galleryImages;

        @Pattern(regexp = "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", message = "Primary color must be a valid hex color")
        private String primaryColor = "#4F46E5";

        @Pattern(regexp = "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", message = "Secondary color must be a valid hex color")
        private String secondaryColor = "#0EA5E9";

        @Pattern(regexp = "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", message = "Background color must be a valid hex color")
        private String backgroundColor = "#F8FAFC";

        @Size(max = 100)
        private String fontFamily = "Inter";

        @Size(max = 30)
        private String buttonStyle = "ROUNDED";

        private boolean showHeroCta = true;

        public String getTemplateName() { return templateName; }
        public void setTemplateName(String templateName) { this.templateName = templateName; }
        public String getHeroHeading() { return heroHeading; }
        public void setHeroHeading(String heroHeading) { this.heroHeading = heroHeading; }
        public String getHeroSubheading() { return heroSubheading; }
        public void setHeroSubheading(String heroSubheading) { this.heroSubheading = heroSubheading; }
        public String getAboutHeading() { return aboutHeading; }
        public void setAboutHeading(String aboutHeading) { this.aboutHeading = aboutHeading; }
        public String getAboutContent() { return aboutContent; }
        public void setAboutContent(String aboutContent) { this.aboutContent = aboutContent; }
        public List<String> getHighlights() { return highlights; }
        public void setHighlights(List<String> highlights) { this.highlights = highlights; }
        public String getBannerUrl() { return bannerUrl; }
        public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }
        public List<String> getGalleryImages() { return galleryImages; }
        public void setGalleryImages(List<String> galleryImages) { this.galleryImages = galleryImages; }
        public String getPrimaryColor() { return primaryColor; }
        public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }
        public String getSecondaryColor() { return secondaryColor; }
        public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }
        public String getBackgroundColor() { return backgroundColor; }
        public void setBackgroundColor(String backgroundColor) { this.backgroundColor = backgroundColor; }
        public String getFontFamily() { return fontFamily; }
        public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }
        public String getButtonStyle() { return buttonStyle; }
        public void setButtonStyle(String buttonStyle) { this.buttonStyle = buttonStyle; }
        public boolean isShowHeroCta() { return showHeroCta; }
        public void setShowHeroCta(boolean showHeroCta) { this.showHeroCta = showHeroCta; }
    }

    public static class LandingPageResponse {
        private Long id;
        private Long eventId;
        private String templateName;
        private String heroHeading;
        private String heroSubheading;
        private String aboutHeading;
        private String aboutContent;
        private List<String> highlights;
        private String bannerUrl;
        private List<String> galleryImages;
        private String primaryColor;
        private String secondaryColor;
        private String backgroundColor;
        private String fontFamily;
        private String buttonStyle;
        private boolean showHeroCta;
        private List<PageSectionResponse> sections;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getEventId() { return eventId; }
        public void setEventId(Long eventId) { this.eventId = eventId; }
        public String getTemplateName() { return templateName; }
        public void setTemplateName(String templateName) { this.templateName = templateName; }
        public String getHeroHeading() { return heroHeading; }
        public void setHeroHeading(String heroHeading) { this.heroHeading = heroHeading; }
        public String getHeroSubheading() { return heroSubheading; }
        public void setHeroSubheading(String heroSubheading) { this.heroSubheading = heroSubheading; }
        public String getAboutHeading() { return aboutHeading; }
        public void setAboutHeading(String aboutHeading) { this.aboutHeading = aboutHeading; }
        public String getAboutContent() { return aboutContent; }
        public void setAboutContent(String aboutContent) { this.aboutContent = aboutContent; }
        public List<String> getHighlights() { return highlights; }
        public void setHighlights(List<String> highlights) { this.highlights = highlights; }
        public String getBannerUrl() { return bannerUrl; }
        public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }
        public List<String> getGalleryImages() { return galleryImages; }
        public void setGalleryImages(List<String> galleryImages) { this.galleryImages = galleryImages; }
        public String getPrimaryColor() { return primaryColor; }
        public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }
        public String getSecondaryColor() { return secondaryColor; }
        public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }
        public String getBackgroundColor() { return backgroundColor; }
        public void setBackgroundColor(String backgroundColor) { this.backgroundColor = backgroundColor; }
        public String getFontFamily() { return fontFamily; }
        public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }
        public String getButtonStyle() { return buttonStyle; }
        public void setButtonStyle(String buttonStyle) { this.buttonStyle = buttonStyle; }
        public boolean isShowHeroCta() { return showHeroCta; }
        public void setShowHeroCta(boolean showHeroCta) { this.showHeroCta = showHeroCta; }
        public List<PageSectionResponse> getSections() { return sections; }
        public void setSections(List<PageSectionResponse> sections) { this.sections = sections; }
    }

    public static class PageSectionRequest {
        @NotNull(message = "Section type is required")
        private SectionType sectionType;

        @NotBlank(message = "Section title is required")
        @Size(max = 200)
        private String title;

        @Size(max = 300)
        private String subtitle;

        @NotNull(message = "Section content is required")
        private Object content;

        private boolean visible = true;

        public SectionType getSectionType() { return sectionType; }
        public void setSectionType(SectionType sectionType) { this.sectionType = sectionType; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSubtitle() { return subtitle; }
        public void setSubtitle(String subtitle) { this.subtitle = subtitle; }
        public Object getContent() { return content; }
        public void setContent(Object content) { this.content = content; }
        public boolean isVisible() { return visible; }
        public void setVisible(boolean visible) { this.visible = visible; }
    }

    public static class PageSectionResponse {
        private Long id;
        private SectionType sectionType;
        private String title;
        private String subtitle;
        private Object content;
        private Integer displayOrder;
        private boolean visible;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public SectionType getSectionType() { return sectionType; }
        public void setSectionType(SectionType sectionType) { this.sectionType = sectionType; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSubtitle() { return subtitle; }
        public void setSubtitle(String subtitle) { this.subtitle = subtitle; }
        public Object getContent() { return content; }
        public void setContent(Object content) { this.content = content; }
        public Integer getDisplayOrder() { return displayOrder; }
        public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
        public boolean isVisible() { return visible; }
        public void setVisible(boolean visible) { this.visible = visible; }
    }

    public static class ReorderSectionsRequest {
        @NotNull(message = "Section IDs order list is required")
        private List<Long> sectionIds;

        public List<Long> getSectionIds() { return sectionIds; }
        public void setSectionIds(List<Long> sectionIds) { this.sectionIds = sectionIds; }
    }
}

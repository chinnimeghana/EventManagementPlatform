package com.eventplatform.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "landing_pages")
public class LandingPage extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false, unique = true)
    private Event event;

    @Column(name = "template_name", nullable = false, length = 60)
    private String templateName = "MODERN_SAAS";

    @Column(name = "hero_heading", nullable = false, length = 255)
    private String heroHeading;

    @Column(name = "hero_subheading", length = 500)
    private String heroSubheading;

    @Column(name = "about_heading", length = 200)
    private String aboutHeading;

    @Column(name = "about_content", columnDefinition = "TEXT")
    private String aboutContent;

    @Column(name = "highlights_json", columnDefinition = "TEXT")
    private String highlightsJson;

    @Column(name = "banner_url", length = 500)
    private String bannerUrl;

    @Column(name = "gallery_images_json", columnDefinition = "TEXT")
    private String galleryImagesJson;

    @Column(name = "primary_color", nullable = false, length = 20)
    private String primaryColor = "#4F46E5";

    @Column(name = "secondary_color", nullable = false, length = 20)
    private String secondaryColor = "#0EA5E9";

    @Column(name = "background_color", nullable = false, length = 20)
    private String backgroundColor = "#F8FAFC";

    @Column(name = "font_family", nullable = false, length = 100)
    private String fontFamily = "Inter";

    @Column(name = "button_style", nullable = false, length = 30)
    private String buttonStyle = "ROUNDED";

    @Column(name = "show_hero_cta", nullable = false)
    private boolean showHeroCta = true;

    @OneToMany(mappedBy = "landingPage", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<PageSection> sections = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Event getEvent() {
        return event;
    }

    public void setEvent(Event event) {
        this.event = event;
    }

    public String getTemplateName() {
        return templateName;
    }

    public void setTemplateName(String templateName) {
        this.templateName = templateName;
    }

    public String getHeroHeading() {
        return heroHeading;
    }

    public void setHeroHeading(String heroHeading) {
        this.heroHeading = heroHeading;
    }

    public String getHeroSubheading() {
        return heroSubheading;
    }

    public void setHeroSubheading(String heroSubheading) {
        this.heroSubheading = heroSubheading;
    }

    public String getAboutHeading() {
        return aboutHeading;
    }

    public void setAboutHeading(String aboutHeading) {
        this.aboutHeading = aboutHeading;
    }

    public String getAboutContent() {
        return aboutContent;
    }

    public void setAboutContent(String aboutContent) {
        this.aboutContent = aboutContent;
    }

    public String getHighlightsJson() {
        return highlightsJson;
    }

    public void setHighlightsJson(String highlightsJson) {
        this.highlightsJson = highlightsJson;
    }

    public String getBannerUrl() {
        return bannerUrl;
    }

    public void setBannerUrl(String bannerUrl) {
        this.bannerUrl = bannerUrl;
    }

    public String getGalleryImagesJson() {
        return galleryImagesJson;
    }

    public void setGalleryImagesJson(String galleryImagesJson) {
        this.galleryImagesJson = galleryImagesJson;
    }

    public String getPrimaryColor() {
        return primaryColor;
    }

    public void setPrimaryColor(String primaryColor) {
        this.primaryColor = primaryColor;
    }

    public String getSecondaryColor() {
        return secondaryColor;
    }

    public void setSecondaryColor(String secondaryColor) {
        this.secondaryColor = secondaryColor;
    }

    public String getBackgroundColor() {
        return backgroundColor;
    }

    public void setBackgroundColor(String backgroundColor) {
        this.backgroundColor = backgroundColor;
    }

    public String getFontFamily() {
        return fontFamily;
    }

    public void setFontFamily(String fontFamily) {
        this.fontFamily = fontFamily;
    }

    public String getButtonStyle() {
        return buttonStyle;
    }

    public void setButtonStyle(String buttonStyle) {
        this.buttonStyle = buttonStyle;
    }

    public boolean isShowHeroCta() {
        return showHeroCta;
    }

    public void setShowHeroCta(boolean showHeroCta) {
        this.showHeroCta = showHeroCta;
    }

    public List<PageSection> getSections() {
        return sections;
    }

    public void setSections(List<PageSection> sections) {
        this.sections = sections;
    }
}

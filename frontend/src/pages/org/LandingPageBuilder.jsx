import { useEffect, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Edit3,
  Save,
  Eye,
  EyeOff,
  Palette,
  Layout,
  Sparkles,
} from 'lucide-react';
import { builderService } from '../../services/builderService';
import LandingPageRenderer from '../../components/landing/LandingPageRenderer';
import ImageUploadField from '../../components/common/ImageUploadField';
import Modal from '../../components/common/Modal';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getApiErrorMessage } from '../../utils/formatters';

const SECTION_TEMPLATES = {
  ABOUT: { title: 'About the Event', subtitle: 'Discover what awaits you', content: { text: '', imageUrl: '' } },
  SCHEDULE: {
    title: 'Event Schedule',
    subtitle: 'Sessions & timeline',
    content: { items: [{ time: '10:00 AM', title: 'Opening Keynote', speaker: '', description: '' }] },
  },
  SPEAKERS: {
    title: 'Speakers & Guests',
    subtitle: 'Meet our featured speakers',
    content: { items: [{ name: '', role: '', company: '', bio: '', photoUrl: '' }] },
  },
  SPONSORS: {
    title: 'Our Sponsors',
    subtitle: 'Supported by industry leaders',
    content: { items: [{ name: '', tier: 'Gold Sponsor', logoUrl: '', website: '' }] },
  },
  VENUE: {
    title: 'Venue Details',
    subtitle: 'How to reach us',
    content: { venueName: '', address: '', directions: '' },
  },
  FAQS: {
    title: 'Frequently Asked Questions',
    subtitle: 'Everything you need to know',
    content: { items: [{ question: '', answer: '' }] },
  },
  CONTACT: {
    title: 'Contact Information',
    subtitle: 'Have questions? Reach out!',
    content: { organizer: '', email: '', phone: '', website: '' },
  },
};

export default function LandingPageBuilder({ event, ticketCategories = [] }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [lp, setLp] = useState({
    templateName: 'MODERN_SAAS',
    heroHeading: event?.title || '',
    heroSubheading: '',
    aboutHeading: '',
    aboutContent: '',
    highlights: [],
    bannerUrl: event?.bannerUrl || '',
    galleryImages: [],
    primaryColor: '#4F46E5',
    secondaryColor: '#0EA5E9',
    backgroundColor: '#F8FAFC',
    fontFamily: 'Inter',
    buttonStyle: 'ROUNDED',
    showHeroCta: true,
    sections: [],
  });

  const [newHighlight, setNewHighlight] = useState('');
  const [newGalleryImage, setNewGalleryImage] = useState('');
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [sectionForm, setSectionForm] = useState({
    sectionType: 'ABOUT',
    title: '',
    subtitle: '',
    visible: true,
    content: {},
  });
  const [savingSection, setSavingSection] = useState(false);
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);

  const loadLandingPage = async () => {
    try {
      const data = await builderService.getLandingPage(event.id);
      setLp({
        ...data,
        highlights: data.highlights || [],
        galleryImages: data.galleryImages || [],
        sections: data.sections || [],
      });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLandingPage();
  }, [event.id]);

  const handleSaveThemeAndHero = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!lp.heroHeading?.trim()) {
      setError('Hero heading is required.');
      return;
    }
    setSaving(true);
    try {
      const updated = await builderService.updateLandingPage(event.id, {
        templateName: lp.templateName,
        heroHeading: lp.heroHeading,
        heroSubheading: lp.heroSubheading,
        aboutHeading: lp.aboutHeading,
        aboutContent: lp.aboutContent,
        highlights: lp.highlights,
        bannerUrl: lp.bannerUrl,
        galleryImages: lp.galleryImages,
        primaryColor: lp.primaryColor,
        secondaryColor: lp.secondaryColor,
        backgroundColor: lp.backgroundColor,
        fontFamily: lp.fontFamily,
        buttonStyle: lp.buttonStyle,
        showHeroCta: lp.showHeroCta,
      });
      setLp((prev) => ({ ...prev, ...updated }));
      setSuccess('Landing page design & content saved.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openAddSection = (type = 'SCHEDULE') => {
    const tpl = SECTION_TEMPLATES[type];
    setEditingSection(null);
    setSectionForm({
      sectionType: type,
      title: tpl.title,
      subtitle: tpl.subtitle,
      visible: true,
      content: JSON.parse(JSON.stringify(tpl.content)),
    });
    setSectionModalOpen(true);
  };

  const openEditSection = (section) => {
    setEditingSection(section);
    setSectionForm({
      sectionType: section.sectionType,
      title: section.title,
      subtitle: section.subtitle || '',
      visible: section.visible !== false,
      content: JSON.parse(JSON.stringify(section.content || SECTION_TEMPLATES[section.sectionType].content)),
    });
    setSectionModalOpen(true);
  };

  const handleSaveSection = async (e) => {
    e.preventDefault();
    setError('');
    if (!sectionForm.title.trim()) {
      setError('Section title is required.');
      return;
    }
    setSavingSection(true);
    try {
      if (editingSection) {
        const updated = await builderService.updateSection(event.id, editingSection.id, sectionForm);
        setLp((prev) => ({
          ...prev,
          sections: prev.sections.map((s) => (s.id === updated.id ? updated : s)),
        }));
        setSuccess('Section updated.');
      } else {
        const created = await builderService.addSection(event.id, sectionForm);
        setLp((prev) => ({ ...prev, sections: [...prev.sections, created] }));
        setSuccess('Section added.');
      }
      setSectionModalOpen(false);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSavingSection(false);
    }
  };

  const handleDeleteSection = async (sectionId) => {
    if (!window.confirm('Remove this section from the landing page?')) return;
    setError('');
    try {
      await builderService.deleteSection(event.id, sectionId);
      setLp((prev) => ({
        ...prev,
        sections: prev.sections.filter((s) => s.id !== sectionId),
      }));
      setSuccess('Section removed.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleMoveSection = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= lp.sections.length) return;
    const reordered = [...lp.sections];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setLp((prev) => ({ ...prev, sections: reordered }));
    try {
      const updated = await builderService.reorderSections(
        event.id,
        reordered.map((s) => s.id)
      );
      setLp((prev) => ({ ...prev, sections: updated }));
    } catch (err) {
      setError(getApiErrorMessage(err));
      await loadLandingPage();
    }
  };

  if (loading) return <LoadingSpinner label="Loading Landing Page Builder..." />;

  return (
    <div>
      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="builder-split">
        {/* Left Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <form onSubmit={handleSaveThemeAndHero} className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Palette size={17} /> Hero, Branding &amp; Theme
              </h2>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                <Save size={14} /> {saving ? 'Saving...' : 'Save Design'}
              </button>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Landing Page Template</label>
                <select
                  className="form-control"
                  value={lp.templateName}
                  onChange={(e) => setLp({ ...lp, templateName: e.target.value })}
                >
                  <option value="MODERN_SAAS">Modern SaaS Gradient</option>
                  <option value="DARK_EXECUTIVE">Dark Executive Summit</option>
                  <option value="MINIMAL_CLEAN">Minimal Light Editorial</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Hero Heading *</label>
                <input
                  type="text"
                  className="form-control"
                  value={lp.heroHeading}
                  onChange={(e) => setLp({ ...lp, heroHeading: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Hero Subheading</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={lp.heroSubheading || ''}
                  onChange={(e) => setLp({ ...lp, heroSubheading: e.target.value })}
                />
              </div>

              <ImageUploadField
                label="Custom Hero Banner"
                value={lp.bannerUrl || ''}
                onChange={(url) => setLp({ ...lp, bannerUrl: url })}
              />

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Primary Color</label>
                  <input
                    type="color"
                    className="form-control"
                    style={{ height: 40, padding: 4 }}
                    value={lp.primaryColor}
                    onChange={(e) => setLp({ ...lp, primaryColor: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Secondary Color</label>
                  <input
                    type="color"
                    className="form-control"
                    style={{ height: 40, padding: 4 }}
                    value={lp.secondaryColor}
                    onChange={(e) => setLp({ ...lp, secondaryColor: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Background</label>
                  <input
                    type="color"
                    className="form-control"
                    style={{ height: 40, padding: 4 }}
                    value={lp.backgroundColor}
                    onChange={(e) => setLp({ ...lp, backgroundColor: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Typography Font</label>
                  <select
                    className="form-control"
                    value={lp.fontFamily}
                    onChange={(e) => setLp({ ...lp, fontFamily: e.target.value })}
                  >
                    <option value="Inter">Inter (Modern Sans)</option>
                    <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                    <option value="Poppins">Poppins</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Playfair Display">Playfair Display (Serif)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Button Style</label>
                  <select
                    className="form-control"
                    value={lp.buttonStyle}
                    onChange={(e) => setLp({ ...lp, buttonStyle: e.target.value })}
                  >
                    <option value="ROUNDED">Rounded</option>
                    <option value="PILL">Pill</option>
                    <option value="SQUARE">Sharp Square</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">About Overview Heading</label>
                <input
                  type="text"
                  className="form-control"
                  value={lp.aboutHeading || ''}
                  onChange={(e) => setLp({ ...lp, aboutHeading: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">About Overview Text</label>
                <textarea
                  rows={3}
                  className="form-control"
                  value={lp.aboutContent || ''}
                  onChange={(e) => setLp({ ...lp, aboutContent: e.target.value })}
                />
              </div>

              {/* Event Highlights */}
              <div className="form-group">
                <label className="form-label">Event Highlights</label>
                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-control"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    placeholder="e.g., Free Swag & Certificate"
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      if (!newHighlight.trim()) return;
                      setLp({ ...lp, highlights: [...lp.highlights, newHighlight.trim()] });
                      setNewHighlight('');
                    }}
                  >
                    <Plus size={15} /> Add
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {lp.highlights.map((hl, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        background: 'var(--bg-page)',
                        padding: '0.4rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.84rem',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Sparkles size={13} color="var(--primary)" /> {hl}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          setLp({ ...lp, highlights: lp.highlights.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gallery Images */}
              <div className="form-group">
                <ImageUploadField
                  label="Add Gallery Image (Upload or URL)"
                  value={newGalleryImage}
                  onChange={(url) => setNewGalleryImage(url)}
                  placeholder="Upload or paste image URL, then click Add to Gallery"
                />
                {newGalleryImage && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setLp({ ...lp, galleryImages: [...lp.galleryImages, newGalleryImage] });
                      setNewGalleryImage('');
                    }}
                  >
                    <Plus size={14} /> Add to Gallery
                  </button>
                )}
                {lp.galleryImages.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                    {lp.galleryImages.map((img, i) => (
                      <span key={i} className="badge badge-neutral">
                        Image #{i + 1}
                        <button
                          type="button"
                          style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
                          onClick={() =>
                            setLp({
                              ...lp,
                              galleryImages: lp.galleryImages.filter((_, idx) => idx !== i),
                            })
                          }
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={lp.showHeroCta}
                  onChange={(e) => setLp({ ...lp, showHeroCta: e.target.checked })}
                />
                Show &ldquo;Register Now&rdquo; CTA button in Hero
              </label>
            </div>
          </form>

          {/* Editable Sections Manager */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Layout size={17} /> Page Sections
              </h2>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                {Object.keys(SECTION_TEMPLATES).map((type) => (
                  <button
                    key={type}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openAddSection(type)}
                  >
                    <Plus size={13} /> {type}
                  </button>
                ))}
              </div>

              {lp.sections.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No sections added yet. Click any section button above to add one.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {lp.sections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.65rem 0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        background: sec.visible === false ? 'var(--bg-page)' : '#ffffff',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{sec.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {sec.sectionType} {sec.visible === false ? '· Hidden' : ''}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={idx === 0}
                          onClick={() => handleMoveSection(idx, -1)}
                          title="Move Up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={idx === lp.sections.length - 1}
                          onClick={() => handleMoveSection(idx, 1)}
                          title="Move Down"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEditSection(sec)}
                          title="Edit Section"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => handleDeleteSection(sec.id)}
                          title="Remove Section"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Live Preview */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.65rem',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              Live Landing Page Preview
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFullPreviewOpen(true)}
            >
              <Eye size={14} /> Fullscreen Preview
            </button>
          </div>

          <div className="builder-preview-frame" style={{ maxHeight: '82vh', overflowY: 'auto' }}>
            <LandingPageRenderer
              event={event}
              landingPage={lp}
              ticketCategories={ticketCategories}
              registrationOpen={true}
              isPreview={true}
            />
          </div>
        </div>
      </div>

      {/* Add / Edit Section Modal */}
      <Modal
        isOpen={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        title={editingSection ? `Edit ${sectionForm.sectionType} Section` : `Add ${sectionForm.sectionType} Section`}
        maxWidth={720}
      >
        <form onSubmit={handleSaveSection}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Section Title *</label>
              <input
                type="text"
                className="form-control"
                value={sectionForm.title}
                onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Subtitle</label>
              <input
                type="text"
                className="form-control"
                value={sectionForm.subtitle}
                onChange={(e) => setSectionForm({ ...sectionForm, subtitle: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={sectionForm.visible}
                onChange={(e) => setSectionForm({ ...sectionForm, visible: e.target.checked })}
              />
              {sectionForm.visible ? <Eye size={15} /> : <EyeOff size={15} />}
              Visible on public landing page
            </label>
          </div>

          <SectionContentEditor
            sectionType={sectionForm.sectionType}
            content={sectionForm.content}
            onChange={(nextContent) => setSectionForm({ ...sectionForm, content: nextContent })}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setSectionModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingSection}>
              {savingSection ? 'Saving...' : 'Save Section'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Fullscreen Preview Modal */}
      <Modal
        isOpen={fullPreviewOpen}
        onClose={() => setFullPreviewOpen(false)}
        title={`Public Page Preview — ${event?.title}`}
        maxWidth={1120}
      >
        <div className="builder-preview-frame">
          <LandingPageRenderer
            event={event}
            landingPage={lp}
            ticketCategories={ticketCategories}
            registrationOpen={true}
            isPreview={false}
          />
        </div>
      </Modal>
    </div>
  );
}

function SectionContentEditor({ sectionType, content, onChange }) {
  const items = Array.isArray(content?.items) ? content.items : [];

  const updateItem = (idx, key, val) => {
    const next = items.map((it, i) => (i === idx ? { ...it, [key]: val } : it));
    onChange({ ...content, items: next });
  };

  const addItem = (blankItem) => {
    onChange({ ...content, items: [...items, blankItem] });
  };

  const removeItem = (idx) => {
    onChange({ ...content, items: items.filter((_, i) => i !== idx) });
  };

  if (sectionType === 'ABOUT') {
    return (
      <>
        <div className="form-group">
          <label className="form-label">About Content</label>
          <textarea
            rows={4}
            className="form-control"
            value={content?.text || ''}
            onChange={(e) => onChange({ ...content, text: e.target.value })}
          />
        </div>
        <ImageUploadField
          label="Section Image (Optional)"
          value={content?.imageUrl || ''}
          onChange={(url) => onChange({ ...content, imageUrl: url })}
        />
      </>
    );
  }

  if (sectionType === 'VENUE') {
    return (
      <>
        <div className="form-group">
          <label className="form-label">Venue Name</label>
          <input
            type="text"
            className="form-control"
            value={content?.venueName || ''}
            onChange={(e) => onChange({ ...content, venueName: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Address</label>
          <input
            type="text"
            className="form-control"
            value={content?.address || ''}
            onChange={(e) => onChange({ ...content, address: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Directions / Parking Notes</label>
          <textarea
            rows={3}
            className="form-control"
            value={content?.directions || ''}
            onChange={(e) => onChange({ ...content, directions: e.target.value })}
          />
        </div>
      </>
    );
  }

  if (sectionType === 'CONTACT') {
    return (
      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label">Organizer Name</label>
          <input
            type="text"
            className="form-control"
            value={content?.organizer || ''}
            onChange={(e) => onChange({ ...content, organizer: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Contact Email</label>
          <input
            type="email"
            className="form-control"
            value={content?.email || ''}
            onChange={(e) => onChange({ ...content, email: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input
            type="tel"
            className="form-control"
            value={content?.phone || ''}
            onChange={(e) => onChange({ ...content, phone: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Website</label>
          <input
            type="url"
            className="form-control"
            value={content?.website || ''}
            onChange={(e) => onChange({ ...content, website: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (sectionType === 'SCHEDULE') {
    return (
      <div>
        {items.map((item, idx) => (
          <div key={idx} className="card" style={{ padding: '0.85rem', marginBottom: '0.75rem' }}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Time Slot</label>
                <input
                  type="text"
                  className="form-control"
                  value={item.time || ''}
                  onChange={(e) => updateItem(idx, 'time', e.target.value)}
                  placeholder="10:00 AM - 11:00 AM"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Session Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={item.title || ''}
                  onChange={(e) => updateItem(idx, 'title', e.target.value)}
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Speaker (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={item.speaker || ''}
                  onChange={(e) => updateItem(idx, 'speaker', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-control"
                  value={item.description || ''}
                  onChange={(e) => updateItem(idx, 'description', e.target.value)}
                />
              </div>
            </div>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => removeItem(idx)}>
              Remove Session
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => addItem({ time: '', title: '', speaker: '', description: '' })}
        >
          <Plus size={14} /> Add Schedule Item
        </button>
      </div>
    );
  }

  if (sectionType === 'SPEAKERS') {
    return (
      <div>
        {items.map((sp, idx) => (
          <div key={idx} className="card" style={{ padding: '0.85rem', marginBottom: '0.75rem' }}>
            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label">Speaker Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={sp.name || ''}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role / Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={sp.role || ''}
                  onChange={(e) => updateItem(idx, 'role', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <input
                  type="text"
                  className="form-control"
                  value={sp.company || ''}
                  onChange={(e) => updateItem(idx, 'company', e.target.value)}
                />
              </div>
            </div>
            <ImageUploadField
              label="Speaker Photo"
              value={sp.photoUrl || ''}
              onChange={(url) => updateItem(idx, 'photoUrl', url)}
            />
            <div className="form-group">
              <label className="form-label">Short Bio</label>
              <input
                type="text"
                className="form-control"
                value={sp.bio || ''}
                onChange={(e) => updateItem(idx, 'bio', e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => removeItem(idx)}>
              Remove Speaker
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => addItem({ name: '', role: '', company: '', bio: '', photoUrl: '' })}
        >
          <Plus size={14} /> Add Speaker
        </button>
      </div>
    );
  }

  if (sectionType === 'SPONSORS') {
    return (
      <div>
        {items.map((sp, idx) => (
          <div key={idx} className="card" style={{ padding: '0.85rem', marginBottom: '0.75rem' }}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Sponsor Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={sp.name || ''}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tier</label>
                <input
                  type="text"
                  className="form-control"
                  value={sp.tier || ''}
                  onChange={(e) => updateItem(idx, 'tier', e.target.value)}
                  placeholder="Platinum / Gold / Community"
                />
              </div>
            </div>
            <ImageUploadField
              label="Sponsor Logo"
              value={sp.logoUrl || ''}
              onChange={(url) => updateItem(idx, 'logoUrl', url)}
            />
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => removeItem(idx)}>
              Remove Sponsor
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => addItem({ name: '', tier: 'Gold Sponsor', logoUrl: '', website: '' })}
        >
          <Plus size={14} /> Add Sponsor
        </button>
      </div>
    );
  }

  if (sectionType === 'FAQS') {
    return (
      <div>
        {items.map((faq, idx) => (
          <div key={idx} className="card" style={{ padding: '0.85rem', marginBottom: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Question</label>
              <input
                type="text"
                className="form-control"
                value={faq.question || ''}
                onChange={(e) => updateItem(idx, 'question', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Answer</label>
              <textarea
                rows={2}
                className="form-control"
                value={faq.answer || ''}
                onChange={(e) => updateItem(idx, 'answer', e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => removeItem(idx)}>
              Remove FAQ
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => addItem({ question: '', answer: '' })}
        >
          <Plus size={14} /> Add FAQ
        </button>
      </div>
    );
  }

  return null;
}

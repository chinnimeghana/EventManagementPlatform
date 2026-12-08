import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';
import ImageUploadField from '../../components/common/ImageUploadField';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getApiErrorMessage } from '../../utils/formatters';
import { isValidEmail, isValidPhone } from '../../utils/validators';

const CATEGORIES = [
  'Technology & AI',
  'Business & Networking',
  'Workshop & Training',
  'College & Hackathon',
  'Design & Product',
  'Community Meetup',
  'Conference',
  'Other',
];

export default function CreateEditEventPage({ embeddedEventId = null, onSaved = null }) {
  const { eventId: routeEventId } = useParams();
  const effectiveEventId = embeddedEventId || routeEventId;
  const isEdit = Boolean(effectiveEventId);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    title: '',
    slug: '',
    description: '',
    category: 'Technology & AI',
    eventDate: '',
    startTime: '10:00',
    endTime: '17:00',
    eventType: 'OFFLINE',
    venue: '',
    locationAddress: '',
    onlineMeetingLink: '',
    organizerName: user?.name || '',
    organizerDetails: user?.description || '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    bannerUrl: '',
    logoUrl: user?.logoUrl || '',
    maxCapacity: 200,
  });

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    async function load() {
      try {
        const ev = await eventService.getEvent(effectiveEventId);
        if (!active) return;
        setForm({
          title: ev.title || '',
          slug: ev.slug || '',
          description: ev.description || '',
          category: ev.category || 'Technology & AI',
          eventDate: ev.eventDate || '',
          startTime: (ev.startTime || '10:00').slice(0, 5),
          endTime: (ev.endTime || '17:00').slice(0, 5),
          eventType: ev.eventType || 'OFFLINE',
          venue: ev.venue || '',
          locationAddress: ev.locationAddress || '',
          onlineMeetingLink: ev.onlineMeetingLink || '',
          organizerName: ev.organizerName || '',
          organizerDetails: ev.organizerDetails || '',
          contactEmail: ev.contactEmail || '',
          contactPhone: ev.contactPhone || '',
          bannerUrl: ev.bannerUrl || '',
          logoUrl: ev.logoUrl || '',
          maxCapacity: ev.maxCapacity || 100,
        });
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [effectiveEventId, isEdit]);

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      next.title = 'Event name must be at least 3 characters.';
    }
    if (!form.description.trim()) {
      next.description = 'Event description is required.';
    }
    if (!form.eventDate) {
      next.eventDate = 'Event date is required.';
    }
    if (!form.startTime) {
      next.startTime = 'Start time is required.';
    }
    if (!form.endTime) {
      next.endTime = 'End time is required.';
    } else if (form.startTime && form.endTime <= form.startTime) {
      next.endTime = 'End time must be after start time.';
    }
    if ((form.eventType === 'OFFLINE' || form.eventType === 'HYBRID') && !form.venue.trim()) {
      next.venue = 'Venue is required for offline or hybrid events.';
    }
    if (!form.organizerName.trim()) {
      next.organizerName = 'Organizer name is required.';
    }
    if (!isValidEmail(form.contactEmail)) {
      next.contactEmail = 'Please provide a valid contact email.';
    }
    if (form.contactPhone && !isValidPhone(form.contactPhone)) {
      next.contactPhone = 'Please provide a valid contact phone number.';
    }
    if (!form.maxCapacity || Number(form.maxCapacity) < 1) {
      next.maxCapacity = 'Maximum capacity must be at least 1.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        maxCapacity: Number(form.maxCapacity),
      };
      if (isEdit) {
        const updated = await eventService.updateEvent(effectiveEventId, payload);
        setSuccess('Event details updated successfully.');
        if (onSaved) onSaved(updated);
      } else {
        const created = await eventService.createEvent(payload);
        navigate(`/dashboard/events/${created.id}`);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading event details..." />;

  return (
    <div>
      {!embeddedEventId && (
        <div style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/dashboard/events')}
            style={{ marginBottom: '0.5rem' }}
          >
            <ArrowLeft size={15} /> Back to My Events
          </button>
          <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800 }}>
            {isEdit ? 'Edit Event Details' : 'Create New Event'}
          </h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Configure event schedule, venue, capacity, and branding assets.
          </p>
        </div>
      )}

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit} className="card">
        <div className="card-body">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Basic Information</h2>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Event Name <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${fieldErrors.title ? 'is-invalid' : ''}`}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., TechFest 2027"
              />
              {fieldErrors.title && <div className="form-error">{fieldErrors.title}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Custom URL Slug (Optional)</label>
              <input
                type="text"
                className="form-control"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="techfest-2027 (auto-generated if empty)"
              />
              <div className="form-hint">Public URL: /event/{form.slug || 'auto-generated-slug'}</div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Event Description <span className="form-required">*</span>
            </label>
            <textarea
              rows={4}
              className={`form-control ${fieldErrors.description ? 'is-invalid' : ''}`}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what participants will learn, experience, and gain..."
            />
            {fieldErrors.description && <div className="form-error">{fieldErrors.description}</div>}
          </div>

          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Category <span className="form-required">*</span></label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Event Type <span className="form-required">*</span></label>
              <select
                className="form-control"
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
              >
                <option value="OFFLINE">Offline (In-Person)</option>
                <option value="ONLINE">Online (Virtual)</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Max Registration Limit <span className="form-required">*</span>
              </label>
              <input
                type="number"
                min={1}
                className={`form-control ${fieldErrors.maxCapacity ? 'is-invalid' : ''}`}
                value={form.maxCapacity}
                onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
              />
              {fieldErrors.maxCapacity && <div className="form-error">{fieldErrors.maxCapacity}</div>}
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Event Date <span className="form-required">*</span></label>
              <input
                type="date"
                className={`form-control ${fieldErrors.eventDate ? 'is-invalid' : ''}`}
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              />
              {fieldErrors.eventDate && <div className="form-error">{fieldErrors.eventDate}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Start Time <span className="form-required">*</span></label>
              <input
                type="time"
                className={`form-control ${fieldErrors.startTime ? 'is-invalid' : ''}`}
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
              {fieldErrors.startTime && <div className="form-error">{fieldErrors.startTime}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">End Time <span className="form-required">*</span></label>
              <input
                type="time"
                className={`form-control ${fieldErrors.endTime ? 'is-invalid' : ''}`}
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
              {fieldErrors.endTime && <div className="form-error">{fieldErrors.endTime}</div>}
            </div>
          </div>

          {(form.eventType === 'OFFLINE' || form.eventType === 'HYBRID') && (
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Venue Name <span className="form-required">*</span></label>
                <input
                  type="text"
                  className={`form-control ${fieldErrors.venue ? 'is-invalid' : ''}`}
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="e.g., Convention Hall A, Tech Park"
                />
                {fieldErrors.venue && <div className="form-error">{fieldErrors.venue}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Full Address</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.locationAddress}
                  onChange={(e) => setForm({ ...form, locationAddress: e.target.value })}
                  placeholder="Street, City, State, PIN"
                />
              </div>
            </div>
          )}

          {(form.eventType === 'ONLINE' || form.eventType === 'HYBRID') && (
            <div className="form-group">
              <label className="form-label">Online Event / Stream Link</label>
              <input
                type="url"
                className="form-control"
                value={form.onlineMeetingLink}
                onChange={(e) => setForm({ ...form, onlineMeetingLink: e.target.value })}
                placeholder="https://meet.example.com/techfest"
              />
            </div>
          )}

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.5rem 0' }} />
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Organizer &amp; Contact Information</h2>

          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Organizer Name <span className="form-required">*</span></label>
              <input
                type="text"
                className={`form-control ${fieldErrors.organizerName ? 'is-invalid' : ''}`}
                value={form.organizerName}
                onChange={(e) => setForm({ ...form, organizerName: e.target.value })}
              />
              {fieldErrors.organizerName && <div className="form-error">{fieldErrors.organizerName}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Contact Email <span className="form-required">*</span></label>
              <input
                type="email"
                className={`form-control ${fieldErrors.contactEmail ? 'is-invalid' : ''}`}
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              />
              {fieldErrors.contactEmail && <div className="form-error">{fieldErrors.contactEmail}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input
                type="tel"
                className={`form-control ${fieldErrors.contactPhone ? 'is-invalid' : ''}`}
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              />
              {fieldErrors.contactPhone && <div className="form-error">{fieldErrors.contactPhone}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Organizer Details</label>
            <textarea
              rows={2}
              className="form-control"
              value={form.organizerDetails}
              onChange={(e) => setForm({ ...form, organizerDetails: e.target.value })}
              placeholder="Brief info about the organizing team or host community..."
            />
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.5rem 0' }} />
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Event Media</h2>

          <div className="form-grid-2">
            <ImageUploadField
              label="Event Banner"
              value={form.bannerUrl}
              onChange={(url) => setForm({ ...form, bannerUrl: url })}
              hint="Recommended: 16:9 wide banner (JPG/PNG/WEBP, max 5MB)"
            />
            <ImageUploadField
              label="Event Logo"
              value={form.logoUrl}
              onChange={(url) => setForm({ ...form, logoUrl: url })}
              hint="Square logo or emblem"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Event & Continue'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

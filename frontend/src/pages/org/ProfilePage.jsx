import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import ImageUploadField from '../../components/common/ImageUploadField';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getApiErrorMessage } from '../../utils/formatters';
import { isValidPhone } from '../../utils/validators';

export default function ProfilePage() {
  const { refreshProfile } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    logoUrl: '',
    description: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const profile = await authService.getProfile();
        if (active) {
          setForm({
            name: profile.name || '',
            email: profile.email || '',
            phone: profile.phone || '',
            logoUrl: profile.logoUrl || '',
            description: profile.description || '',
          });
        }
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
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Organization name must be at least 2 characters.');
      return;
    }
    if (!isValidPhone(form.phone)) {
      setError('Please enter a valid phone number.');
      return;
    }

    setSaving(true);
    try {
      await authService.updateProfile({
        name: form.name,
        phone: form.phone,
        logoUrl: form.logoUrl,
        description: form.description,
      });
      await refreshProfile();
      setSuccess('Organization profile updated.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading organization profile..." />;

  return (
    <div style={{ maxWidth: 720 }}>
      <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.55rem', fontWeight: 800 }}>
        Organization Profile
      </h1>
      <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        Manage your organization details, contact number, and brand logo.
      </p>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit} className="card">
        <div className="card-body">
          <div className="form-group">
            <label className="form-label">Organization Name</label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Account Email</label>
              <input type="email" className="form-control" value={form.email} disabled />
              <div className="form-hint">Account email cannot be changed.</div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <ImageUploadField
            label="Organization Logo"
            value={form.logoUrl}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
          />

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={4}
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

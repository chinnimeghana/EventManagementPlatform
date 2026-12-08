import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, ArrowUp, ArrowDown, ListChecks } from 'lucide-react';
import { builderService } from '../../services/builderService';
import DynamicRegistrationForm from '../../components/registration/DynamicRegistrationForm';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getApiErrorMessage } from '../../utils/formatters';

const FIELD_TYPES = [
  { value: 'SHORT_TEXT', label: 'Short Text' },
  { value: 'LONG_TEXT', label: 'Long Text' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'PHONE', label: 'Phone' },
  { value: 'NUMBER', label: 'Number' },
  { value: 'DROPDOWN', label: 'Dropdown' },
  { value: 'RADIO', label: 'Radio Button' },
  { value: 'CHECKBOX', label: 'Checkbox' },
  { value: 'DATE', label: 'Date' },
];

const OPTION_TYPES = new Set(['DROPDOWN', 'RADIO', 'CHECKBOX']);

export default function FormBuilder({ event, ticketCategories = [] }) {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    label: '',
    fieldType: 'SHORT_TEXT',
    placeholder: '',
    required: true,
    optionsText: '',
  });

  const loadFields = async () => {
    try {
      const data = await builderService.getFormFields(event.id);
      setFields(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFields();
  }, [event.id]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      label: '',
      fieldType: 'SHORT_TEXT',
      placeholder: '',
      required: true,
      optionsText: '',
    });
  };

  const handleSaveField = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.label.trim()) {
      setError('Field label is required.');
      return;
    }

    const requiresOptions = OPTION_TYPES.has(form.fieldType);
    const options = requiresOptions
      ? form.optionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    if (requiresOptions && options.length === 0) {
      setError('Please enter at least one comma-separated option.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        label: form.label.trim(),
        fieldType: form.fieldType,
        placeholder: form.placeholder.trim(),
        required: form.required,
        options,
      };
      if (editingId) {
        const updated = await builderService.updateFormField(event.id, editingId, payload);
        setFields((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
        setSuccess('Field updated.');
      } else {
        const created = await builderService.addFormField(event.id, payload);
        setFields((prev) => [...prev, created]);
        setSuccess('Custom field added.');
      }
      resetForm();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (field) => {
    setEditingId(field.id);
    setForm({
      label: field.label,
      fieldType: field.fieldType,
      placeholder: field.placeholder || '',
      required: field.required,
      optionsText: (field.options || []).join(', '),
    });
  };

  const handleDelete = async (fieldId) => {
    if (!window.confirm('Delete this registration field?')) return;
    setError('');
    try {
      await builderService.deleteFormField(event.id, fieldId);
      setFields((prev) => prev.filter((f) => f.id !== fieldId));
      if (editingId === fieldId) resetForm();
      setSuccess('Field removed.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleMove = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    const reordered = [...fields];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);
    setFields(reordered);
    try {
      const saved = await builderService.reorderFormFields(
        event.id,
        reordered.map((f) => f.id)
      );
      setFields(saved);
    } catch (err) {
      setError(getApiErrorMessage(err));
      await loadFields();
    }
  };

  if (loading) return <LoadingSpinner label="Loading Registration Form Builder..." />;

  return (
    <div>
      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="builder-split">
        {/* Left: Add/Edit Field + Field List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <form onSubmit={handleSaveField} className="card">
            <div className="card-header">
              <h2 className="card-title">
                {editingId ? 'Edit Custom Field' : 'Add Registration Field'}
              </h2>
              {editingId && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Field Label *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="e.g., College / Organization Name, T-Shirt Size"
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Field Type *</label>
                  <select
                    className="form-control"
                    value={form.fieldType}
                    onChange={(e) => setForm({ ...form, fieldType: e.target.value })}
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Placeholder</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.placeholder}
                    onChange={(e) => setForm({ ...form, placeholder: e.target.value })}
                    placeholder="Optional helper text"
                  />
                </div>
              </div>

              {OPTION_TYPES.has(form.fieldType) && (
                <div className="form-group">
                  <label className="form-label">Options (comma-separated) *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.optionsText}
                    onChange={(e) => setForm({ ...form, optionsText: e.target.value })}
                    placeholder="e.g., Small, Medium, Large, XL"
                  />
                </div>
              )}

              <div className="form-group">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={form.required}
                    onChange={(e) => setForm({ ...form, required: e.target.checked })}
                  />
                  Required field
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                <Plus size={15} />
                {saving ? 'Saving...' : editingId ? 'Update Field' : 'Add Field to Form'}
              </button>
            </div>
          </form>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <ListChecks size={17} /> Configured Fields ({fields.length})
              </h2>
            </div>
            <div className="card-body">
              <div className="alert alert-info" style={{ fontSize: '0.82rem' }}>
                Full Name, Email, Phone, and Ticket Category are always included automatically.
              </div>

              {fields.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No custom fields yet. Add fields above to collect extra participant info.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {fields.map((f, idx) => (
                    <div
                      key={f.id}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.65rem 0.75rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                          {f.label}{' '}
                          {f.required && <span style={{ color: 'var(--danger)' }}>*</span>}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {f.fieldType}
                          {f.options?.length > 0 ? ` · Options: ${f.options.join(', ')}` : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.2rem' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={idx === fields.length - 1}
                          onClick={() => handleMove(idx, 1)}
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleEdit(f)}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => handleDelete(f.id)}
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

        {/* Right: Live Registration Form Preview */}
        <div>
          <DynamicRegistrationForm
            ticketCategories={ticketCategories}
            fields={fields}
            isPreview={true}
            registrationOpen={true}
          />
        </div>
      </div>
    </div>
  );
}

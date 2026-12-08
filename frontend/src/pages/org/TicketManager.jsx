import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit3, Ticket } from 'lucide-react';
import { builderService } from '../../services/builderService';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { formatDateTime, getApiErrorMessage } from '../../utils/formatters';

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  return iso.slice(0, 16);
}

export default function TicketManager({ event, onChanged = null }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [saving, setSaving] = useState(false);

  const nowStr = new Date().toISOString().slice(0, 16);
  const defaultEndStr = event?.eventDate ? `${event.eventDate}T23:59` : new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 16);

  const [form, setForm] = useState({
    name: '',
    description: '',
    totalQuantity: 50,
    registrationStartDate: nowStr,
    registrationEndDate: defaultEndStr,
    active: true,
  });

  const loadTickets = async () => {
    try {
      const data = await builderService.getTickets(event.id);
      setTickets(data);
      if (onChanged) onChanged(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [event.id]);

  const openCreate = () => {
    setEditingTicket(null);
    setForm({
      name: '',
      description: '',
      totalQuantity: 50,
      registrationStartDate: new Date().toISOString().slice(0, 16),
      registrationEndDate: defaultEndStr,
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (tc) => {
    setEditingTicket(tc);
    setForm({
      name: tc.name,
      description: tc.description || '',
      totalQuantity: tc.totalQuantity,
      registrationStartDate: toLocalDateTimeInput(tc.registrationStartDate),
      registrationEndDate: toLocalDateTimeInput(tc.registrationEndDate),
      active: tc.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim()) {
      setError('Ticket category name is required.');
      return;
    }
    if (!form.totalQuantity || Number(form.totalQuantity) < 1) {
      setError('Total quantity must be at least 1.');
      return;
    }
    if (!form.registrationStartDate || !form.registrationEndDate) {
      setError('Registration start and end date/time are required.');
      return;
    }
    if (form.registrationEndDate <= form.registrationStartDate) {
      setError('Registration end date/time must be after start date/time.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        totalQuantity: Number(form.totalQuantity),
        registrationStartDate: `${form.registrationStartDate}:00`.slice(0, 19),
        registrationEndDate: `${form.registrationEndDate}:00`.slice(0, 19),
        active: form.active,
      };
      if (editingTicket) {
        await builderService.updateTicket(event.id, editingTicket.id, payload);
        setSuccess('Ticket category updated.');
      } else {
        await builderService.createTicket(event.id, payload);
        setSuccess('Ticket category created.');
      }
      setModalOpen(false);
      await loadTickets();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tc) => {
    if (!window.confirm(`Delete ticket category "${tc.name}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await builderService.deleteTicket(event.id, tc.id);
      setSuccess('Ticket category deleted.');
      await loadTickets();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading ticket categories..." />;

  return (
    <div>
      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Free Ticket Categories &amp; Capacity</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Max event-wide capacity: <strong>{event.maxCapacity}</strong> seats. All passes are free.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={15} /> Add Ticket Category
          </button>
        </div>

        <div className="card-body">
          {tickets.length === 0 ? (
            <div className="alert alert-warning" style={{ marginBottom: 0 }}>
              Add at least one ticket category (e.g. General Pass, Student Pass, VIP Pass) before publishing your event.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              {tickets.map((tc) => {
                const pct = tc.totalQuantity > 0 ? Math.min(100, Math.round((tc.bookedQuantity / tc.totalQuantity) * 100)) : 0;
                return (
                  <div
                    key={tc.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.8rem',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Ticket size={16} color="var(--primary)" /> {tc.name}
                        </span>
                        <span className={`badge ${tc.availableForRegistration ? 'badge-success' : 'badge-warning'}`}>
                          {tc.availableForRegistration ? 'Open · FREE' : tc.availabilityReason}
                        </span>
                      </div>
                      {tc.description && (
                        <p style={{ margin: '0.45rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          {tc.description}
                        </p>
                      )}

                      <div style={{ marginTop: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                          <span>Booked: <strong>{tc.bookedQuantity}</strong> / {tc.totalQuantity}</span>
                          <span><strong>{tc.remainingQuantity}</strong> left</span>
                        </div>
                        <div style={{ height: 7, borderRadius: 999, background: 'var(--bg-muted)', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)' }} />
                        </div>
                      </div>

                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.6rem' }}>
                        Opens: {formatDateTime(tc.registrationStartDate)}
                        <br />
                        Closes: {formatDateTime(tc.registrationEndDate)}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem', borderTop: '1px solid var(--border)', paddingTop: '0.65rem' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(tc)}>
                        <Edit3 size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDelete(tc)}
                        disabled={tc.bookedQuantity > 0}
                        title={tc.bookedQuantity > 0 ? 'Cannot delete category with registrations' : 'Delete'}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTicket ? 'Edit Ticket Category' : 'Create Ticket Category'}
      >
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Category Name *</label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., General Pass, Student Pass, VIP Pass"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={2}
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What does this pass include?"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Total Seats / Quantity *</label>
            <input
              type="number"
              min={editingTicket ? editingTicket.bookedQuantity || 1 : 1}
              className="form-control"
              value={form.totalQuantity}
              onChange={(e) => setForm({ ...form, totalQuantity: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Registration Start Date &amp; Time *</label>
              <input
                type="datetime-local"
                className="form-control"
                value={form.registrationStartDate}
                onChange={(e) => setForm({ ...form, registrationStartDate: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Registration End Date &amp; Time *</label>
              <input
                type="datetime-local"
                className="form-control"
                value={form.registrationEndDate}
                onChange={(e) => setForm({ ...form, registrationEndDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active for public registration
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingTicket ? 'Save Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

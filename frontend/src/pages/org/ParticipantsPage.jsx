import { useEffect, useState } from 'react';
import { Download, Search, Eye, Users } from 'lucide-react';
import { eventService } from '../../services/eventService';
import { builderService } from '../../services/builderService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { formatDateTime, getApiErrorMessage } from '../../utils/formatters';

export default function ParticipantsPage({ embeddedEventId = null }) {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(embeddedEventId || '');
  const [tickets, setTickets] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [ticketCategoryId, setTicketCategoryId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedParticipant, setSelectedParticipant] = useState(null);

  useEffect(() => {
    if (embeddedEventId) {
      setSelectedEventId(embeddedEventId);
      setLoading(false);
      return;
    }
    let active = true;
    async function loadEvents() {
      try {
        const data = await eventService.listEvents();
        if (!active) return;
        setEvents(data);
        if (data.length > 0) {
          setSelectedEventId(data[0].id);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadEvents();
    return () => {
      active = false;
    };
  }, [embeddedEventId]);

  const loadParticipantsAndTickets = async (evId) => {
    if (!evId) return;
    setFetching(true);
    setError('');
    try {
      const [ticketData, partData] = await Promise.all([
        builderService.getTickets(evId),
        eventService.getParticipants(evId, buildParams()),
      ]);
      setTickets(ticketData);
      setParticipants(partData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setFetching(false);
    }
  };

  const buildParams = () => {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (ticketCategoryId) params.ticketCategoryId = ticketCategoryId;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    return params;
  };

  useEffect(() => {
    if (selectedEventId) {
      loadParticipantsAndTickets(selectedEventId);
    }
  }, [selectedEventId]);

  const handleFilterSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEventId) return;
    setFetching(true);
    setError('');
    try {
      const data = await eventService.getParticipants(selectedEventId, buildParams());
      setParticipants(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setFetching(false);
    }
  };

  const handleResetFilters = async () => {
    setSearch('');
    setTicketCategoryId('');
    setFromDate('');
    setToDate('');
    if (!selectedEventId) return;
    setFetching(true);
    try {
      const data = await eventService.getParticipants(selectedEventId, {});
      setParticipants(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setFetching(false);
    }
  };

  const handleExportCsv = async () => {
    if (!selectedEventId) return;
    try {
      const blob = await eventService.exportParticipantsCsv(selectedEventId, buildParams());
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `participants-event-${selectedEventId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err, 'CSV export failed.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading registrations..." />;

  if (!embeddedEventId && events.length === 0) {
    return (
      <EmptyState
        icon={<Users size={26} />}
        title="No events found"
        description="Create an event first to view and manage participant registrations."
      />
    );
  }

  return (
    <div>
      {!embeddedEventId && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800 }}>Registrations</h1>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Search, filter, inspect dynamic responses, and export participants to CSV.
            </p>
          </div>
          <div style={{ minWidth: 260 }}>
            <select
              className="form-control"
              value={selectedEventId}
              onChange={(e) => {
                setTicketCategoryId('');
                setSelectedEventId(e.target.value);
              }}
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.totalRegistrations} registered)
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {/* Search & Filters Bar */}
      <form onSubmit={handleFilterSubmit} className="card" style={{ marginBottom: '1rem' }}>
        <div className="card-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '0.75rem',
              alignItems: 'end',
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Search Name / Email / Phone</label>
              <input
                type="text"
                className="form-control"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search participant or REG ID..."
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Ticket Category</label>
              <select
                className="form-control"
                value={ticketCategoryId}
                onChange={(e) => setTicketCategoryId(e.target.value)}
              >
                <option value="">All Categories</option>
                {tickets.map((tc) => (
                  <option key={tc.id} value={tc.id}>
                    {tc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">From Date</label>
              <input
                type="date"
                className="form-control"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">To Date</label>
              <input
                type="date"
                className="form-control"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary btn-sm">
                <Search size={14} /> Filter
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
                Reset
              </button>
              <button type="button" className="btn btn-success btn-sm" onClick={handleExportCsv}>
                <Download size={14} /> CSV
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Participants Table */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Participants ({participants.length})</h2>
        </div>
        {fetching ? (
          <LoadingSpinner label="Searching participants..." />
        ) : participants.length === 0 ? (
          <div className="card-body">
            <EmptyState
              title="No matching participants"
              description="Try clearing your filters or share the event registration link with attendees."
            />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reg ID</th>
                  <th>Participant</th>
                  <th>Phone</th>
                  <th>Ticket</th>
                  <th>Status</th>
                  <th>Registered At</th>
                  <th style={{ textAlign: 'right' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <code style={{ fontSize: '0.8rem', fontWeight: 700 }}>{p.registrationCode}</code>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.participantName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {p.participantEmail}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.86rem' }}>{p.participantPhone}</td>
                    <td>
                      <span className="badge badge-primary">{p.ticketCategoryName}</span>
                    </td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {formatDateTime(p.registeredAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedParticipant(p)}
                      >
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Participant Details Modal */}
      <Modal
        isOpen={Boolean(selectedParticipant)}
        onClose={() => setSelectedParticipant(null)}
        title={`Participant Details — ${selectedParticipant?.registrationCode || ''}`}
      >
        {selectedParticipant && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-grid-2" style={{ background: 'var(--bg-page)', padding: '1rem', borderRadius: 10 }}>
              <div>
                <div className="stat-label">Full Name</div>
                <div style={{ fontWeight: 700 }}>{selectedParticipant.participantName}</div>
              </div>
              <div>
                <div className="stat-label">Ticket Pass</div>
                <div style={{ fontWeight: 700 }}>{selectedParticipant.ticketCategoryName}</div>
              </div>
              <div>
                <div className="stat-label">Email</div>
                <div>{selectedParticipant.participantEmail}</div>
              </div>
              <div>
                <div className="stat-label">Phone</div>
                <div>{selectedParticipant.participantPhone}</div>
              </div>
              <div>
                <div className="stat-label">Registration ID</div>
                <code>{selectedParticipant.registrationCode}</code>
              </div>
              <div>
                <div className="stat-label">Registered At</div>
                <div>{formatDateTime(selectedParticipant.registeredAt)}</div>
              </div>
            </div>

            <div>
              <h3 style={{ margin: '0 0 0.6rem', fontSize: '0.98rem', fontWeight: 700 }}>
                Custom Registration Answers
              </h3>
              {!selectedParticipant.answers?.length ? (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No custom fields were configured for this event.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {selectedParticipant.answers.map((ans, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        padding: '0.65rem 0.85rem',
                      }}
                    >
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                        {ans.fieldLabel}
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 500, marginTop: 2 }}>
                        {ans.answerValue || <span style={{ color: 'var(--text-muted)' }}>(No answer)</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

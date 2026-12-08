import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Edit3,
  Layout,
  ClipboardList,
  Ticket,
  Users,
  Globe,
  EyeOff,
  Lock,
  Unlock,
  ExternalLink,
  Trash2,
  Ban,
} from 'lucide-react';
import { eventService } from '../../services/eventService';
import { builderService } from '../../services/builderService';
import CreateEditEventPage from './CreateEditEventPage';
import LandingPageBuilder from './LandingPageBuilder';
import FormBuilder from './FormBuilder';
import TicketManager from './TicketManager';
import ParticipantsPage from './ParticipantsPage';
import StatusBadge from '../../components/common/StatusBadge';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime, getApiErrorMessage } from '../../utils/formatters';

export default function EventManagePage() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const loadAll = async () => {
    try {
      const [evData, statsData, ticketData] = await Promise.all([
        eventService.getEvent(eventId),
        eventService.getEventStats(eventId),
        builderService.getTickets(eventId),
      ]);
      setEvent(evData);
      setStats(statsData);
      setTickets(ticketData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [eventId]);

  const runAction = async (fn, msg) => {
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await fn(eventId);
      setSuccess(msg);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Permanently delete "${event.title}"?`)) return;
    try {
      await eventService.deleteEvent(eventId);
      navigate('/dashboard/events');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleCancel = async () => {
    if (!window.confirm(`Cancel "${event.title}" and close registrations?`)) return;
    await runAction(eventService.cancelEvent, 'Event cancelled.');
  };

  if (loading) return <LoadingSpinner label="Loading event workspace..." />;
  if (!event) return <AlertBanner type="error" message={error || 'Event not found.'} />;

  const publicUrl = `${window.location.origin}/event/${event.slug}`;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => navigate('/dashboard/events')}
          style={{ marginBottom: '0.4rem' }}
        >
          <ArrowLeft size={15} /> All Events
        </button>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800 }}>{event.title}</h1>
              <StatusBadge status={event.status} />
              {event.registrationClosed && event.status === 'PUBLISHED' && (
                <span className="badge badge-warning">Registrations Closed</span>
              )}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {formatDate(event.eventDate)} · {formatTime(event.startTime)} – {formatTime(event.endTime)} ·{' '}
              <code>/event/{event.slug}</code>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {event.status === 'PUBLISHED' && (
              <>
                <Link to={`/event/${event.slug}`} target="_blank" className="btn btn-secondary btn-sm">
                  <ExternalLink size={14} /> Open Public Page
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={() =>
                    runAction(eventService.unpublishEvent, 'Event unpublished (moved to Draft).')
                  }
                >
                  <EyeOff size={14} /> Unpublish
                </button>
                {event.registrationClosed ? (
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    disabled={busy}
                    onClick={() =>
                      runAction(eventService.openRegistrations, 'Registrations reopened.')
                    }
                  >
                    <Unlock size={14} /> Open Registrations
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={busy}
                    onClick={() =>
                      runAction(eventService.closeRegistrations, 'Registrations closed.')
                    }
                  >
                    <Lock size={14} /> Close Registrations
                  </button>
                )}
              </>
            )}

            {event.status === 'DRAFT' && (
              <button
                type="button"
                className="btn btn-success btn-sm"
                disabled={busy}
                onClick={() => runAction(eventService.publishEvent, 'Event published live!')}
              >
                <Globe size={14} /> Publish Event
              </button>
            )}

            {event.status !== 'CANCELLED' && event.status !== 'TAKEN_DOWN' && (
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={handleCancel}>
                <Ban size={14} /> Cancel
              </button>
            )}

            <button type="button" className="btn btn-outline-danger btn-sm" disabled={busy} onClick={handleDelete}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      {/* Navigation Tabs */}
      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-link ${tab === 'overview' ? 'active' : ''}`}
          onClick={() => setTab('overview')}
        >
          <BarChart3 size={16} /> Overview &amp; Stats
        </button>
        <button
          type="button"
          className={`tab-link ${tab === 'details' ? 'active' : ''}`}
          onClick={() => setTab('details')}
        >
          <Edit3 size={16} /> Event Details
        </button>
        <button
          type="button"
          className={`tab-link ${tab === 'landing' ? 'active' : ''}`}
          onClick={() => setTab('landing')}
        >
          <Layout size={16} /> Landing Page Builder
        </button>
        <button
          type="button"
          className={`tab-link ${tab === 'form' ? 'active' : ''}`}
          onClick={() => setTab('form')}
        >
          <ClipboardList size={16} /> Registration Form Builder
        </button>
        <button
          type="button"
          className={`tab-link ${tab === 'tickets' ? 'active' : ''}`}
          onClick={() => setTab('tickets')}
        >
          <Ticket size={16} /> Ticket Categories
        </button>
        <button
          type="button"
          className={`tab-link ${tab === 'participants' ? 'active' : ''}`}
          onClick={() => setTab('participants')}
        >
          <Users size={16} /> Participants ({event.totalRegistrations})
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="stats-grid" style={{ marginBottom: 0 }}>
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Registrations</div>
                <div className="stat-value">{stats?.totalRegistrations ?? 0}</div>
              </div>
              <div className="stat-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
                <Users size={22} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Max Event Limit</div>
                <div className="stat-value">{stats?.maxCapacity ?? event.maxCapacity}</div>
              </div>
              <div className="stat-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                <Ticket size={22} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Remaining Seats</div>
                <div className="stat-value">{stats?.remainingSeats ?? 0}</div>
              </div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
                <BarChart3 size={22} />
              </div>
            </div>
          </div>

          {event.status === 'PUBLISHED' && (
            <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <span>
                <strong>Public Registration URL:</strong>{' '}
                <a href={publicUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
                  {publicUrl}
                </a>
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigator.clipboard?.writeText(publicUrl)}
              >
                Copy Link
              </button>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Registrations by Ticket Category</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTab('tickets')}>
                Manage Categories
              </button>
            </div>
            <div className="card-body">
              {!stats?.ticketCategoryStats?.length ? (
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  No ticket categories created yet. Go to the <strong>Ticket Categories</strong> tab to add passes.
                </p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Category Name</th>
                        <th>Booked</th>
                        <th>Total Seats</th>
                        <th>Remaining</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.ticketCategoryStats.map((row) => (
                        <tr key={row.categoryId}>
                          <td style={{ fontWeight: 700 }}>{row.categoryName}</td>
                          <td>{row.bookedQuantity}</td>
                          <td>{row.totalQuantity}</td>
                          <td>
                            <span className={`badge ${row.remainingQuantity > 0 ? 'badge-success' : 'badge-danger'}`}>
                              {row.remainingQuantity} left
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'details' && (
        <CreateEditEventPage embeddedEventId={event.id} onSaved={() => loadAll()} />
      )}

      {tab === 'landing' && (
        <LandingPageBuilder event={event} ticketCategories={tickets} />
      )}

      {tab === 'form' && (
        <FormBuilder event={event} ticketCategories={tickets} />
      )}

      {tab === 'tickets' && (
        <TicketManager event={event} onChanged={(nextTickets) => setTickets(nextTickets)} />
      )}

      {tab === 'participants' && (
        <ParticipantsPage embeddedEventId={event.id} />
      )}
    </div>
  );
}

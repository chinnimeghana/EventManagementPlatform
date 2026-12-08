import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  PlusCircle,
  ExternalLink,
  Settings,
  Trash2,
  Globe,
  EyeOff,
  Ban,
} from 'lucide-react';
import { eventService } from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatTime, getApiErrorMessage } from '../../utils/formatters';

export default function MyEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadEvents = async () => {
    try {
      const data = await eventService.listEvents();
      setEvents(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleAction = async (eventId, actionFn, successMsg) => {
    setError('');
    setSuccess('');
    setBusyId(eventId);
    try {
      await actionFn(eventId);
      setSuccess(successMsg);
      await loadEvents();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.title}" permanently? This cannot be undone.`)) return;
    await handleAction(event.id, eventService.deleteEvent, 'Event deleted.');
  };

  const handleCancel = async (event) => {
    if (!window.confirm(`Cancel "${event.title}" and close all registrations?`)) return;
    await handleAction(event.id, eventService.cancelEvent, 'Event cancelled.');
  };

  if (loading) return <LoadingSpinner label="Loading your events..." />;

  return (
    <div>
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
          <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800 }}>My Events</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Create, customize, publish, and track all events owned by your organization.
          </p>
        </div>

        <Link to="/dashboard/events/new" className="btn btn-primary">
          <PlusCircle size={17} />
          Create Event
        </Link>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />
      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

      {events.length === 0 ? (
        <EmptyState
          icon={<Calendar size={26} />}
          title="No events created yet"
          description="Get started by creating an event, customizing its landing page, adding free ticket passes, and publishing."
          action={
            <Link to="/dashboard/events/new" className="btn btn-primary">
              <PlusCircle size={16} />
              Create Your First Event
            </Link>
          }
        />
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Schedule &amp; Type</th>
                  <th>Status</th>
                  <th>Capacity</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{ev.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {ev.category} · /event/{ev.slug}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>{formatDate(ev.eventDate)}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {formatTime(ev.startTime)} – {formatTime(ev.endTime)} · {ev.eventType}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                        <StatusBadge status={ev.status} />
                        {ev.registrationClosed && ev.status === 'PUBLISHED' && (
                          <span className="badge badge-warning">Registrations Closed</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                        {ev.totalRegistrations} / {ev.maxCapacity}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {ev.remainingSeats} seats left
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <Link
                          to={`/dashboard/events/${ev.id}`}
                          className="btn btn-primary btn-sm"
                        >
                          <Settings size={14} />
                          Manage
                        </Link>

                        {ev.status === 'PUBLISHED' && (
                          <>
                            <Link
                              to={`/event/${ev.slug}`}
                              target="_blank"
                              className="btn btn-secondary btn-sm"
                              title="View Public Event Page"
                            >
                              <ExternalLink size={14} />
                            </Link>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={busyId === ev.id}
                              onClick={() =>
                                handleAction(ev.id, eventService.unpublishEvent, 'Event moved back to draft.')
                              }
                              title="Unpublish"
                            >
                              <EyeOff size={14} />
                            </button>
                          </>
                        )}

                        {ev.status === 'DRAFT' && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            disabled={busyId === ev.id}
                            onClick={() =>
                              handleAction(ev.id, eventService.publishEvent, 'Event published live!')
                            }
                            title="Publish Event"
                          >
                            <Globe size={14} />
                            Publish
                          </button>
                        )}

                        {ev.status !== 'CANCELLED' && ev.status !== 'TAKEN_DOWN' && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={busyId === ev.id}
                            onClick={() => handleCancel(ev)}
                            title="Cancel Event"
                          >
                            <Ban size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          disabled={busyId === ev.id}
                          onClick={() => handleDelete(ev)}
                          title="Delete Event"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Users,
  Clock,
  History,
  PlusCircle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { eventService } from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { formatDate, formatDateTime, getApiErrorMessage } from '../../utils/formatters';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await eventService.getDashboardSummary();
        if (active) setSummary(data);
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

  if (loading) return <LoadingSpinner label="Loading dashboard metrics..." />;

  const statCards = [
    {
      label: 'Total Events Created',
      value: summary?.totalEvents ?? 0,
      icon: <Calendar size={22} />,
      bg: '#eef2ff',
      color: '#4f46e5',
    },
    {
      label: 'Active Published Events',
      value: summary?.activeEvents ?? 0,
      icon: <CheckCircle2 size={22} />,
      bg: '#ecfdf5',
      color: '#10b981',
    },
    {
      label: 'Total Registrations',
      value: summary?.totalRegistrations ?? 0,
      icon: <Users size={22} />,
      bg: '#e0f2fe',
      color: '#0284c7',
    },
    {
      label: 'Upcoming Events',
      value: summary?.upcomingEvents ?? 0,
      icon: <Clock size={22} />,
      bg: '#fef3c7',
      color: '#d97706',
    },
    {
      label: 'Past Events',
      value: summary?.pastEvents ?? 0,
      icon: <History size={22} />,
      bg: '#f1f5f9',
      color: '#475569',
    },
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>Dashboard</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Overview of your organization&apos;s events and participant registrations.
          </p>
        </div>

        <Link to="/dashboard/events/new" className="btn btn-primary">
          <PlusCircle size={17} />
          Create New Event
        </Link>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      <div className="stats-grid">
        {statCards.map((card) => (
          <div key={card.label} className="stat-card">
            <div>
              <div className="stat-label">{card.label}</div>
              <div className="stat-value">{card.value}</div>
            </div>
            <div className="stat-icon" style={{ background: card.bg, color: card.color }}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="form-grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Events</h2>
            <Link to="/dashboard/events" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            {!summary?.upcomingEventsList?.length ? (
              <EmptyState
                title="No upcoming events"
                description="Create your first event to start building its landing page and collecting registrations."
                action={
                  <Link to="/dashboard/events/new" className="btn btn-primary btn-sm">
                    Create Event
                  </Link>
                }
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {summary.upcomingEventsList.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      padding: '0.9rem',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <Link
                          to={`/dashboard/events/${ev.id}`}
                          style={{ fontWeight: 700, fontSize: '0.95rem' }}
                        >
                          {ev.title}
                        </Link>
                        <StatusBadge status={ev.status} />
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {formatDate(ev.eventDate)} · {ev.totalRegistrations} / {ev.maxCapacity} registered
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      {ev.status === 'PUBLISHED' && (
                        <Link
                          to={`/event/${ev.slug}`}
                          target="_blank"
                          className="btn btn-ghost btn-sm"
                          title="Open Public Page"
                        >
                          <ExternalLink size={14} />
                        </Link>
                      )}
                      <Link to={`/dashboard/events/${ev.id}`} className="btn btn-secondary btn-sm">
                        Manage
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Registrations</h2>
            <Link to="/dashboard/registrations" className="btn btn-ghost btn-sm">
              All Participants <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            {!summary?.recentRegistrations?.length ? (
              <EmptyState
                title="No registrations yet"
                description="Once you publish an event and share its public link, new participant signups will appear here."
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Participant</th>
                      <th>Event</th>
                      <th>Ticket</th>
                      <th>Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentRegistrations.map((reg) => (
                      <tr key={reg.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{reg.participantName}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {reg.participantEmail}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.84rem' }}>{reg.eventTitle}</td>
                        <td>
                          <span className="badge badge-primary">{reg.ticketCategoryName}</span>
                        </td>
                        <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(reg.registeredAt)}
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
    </div>
  );
}

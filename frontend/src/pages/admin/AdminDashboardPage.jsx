import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Users,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  Ban,
  RotateCcw,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, getApiErrorMessage } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('organizations');
  const [stats, setStats] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadAll = async () => {
    try {
      const [dash, orgs, evs] = await Promise.all([
        adminService.getDashboard(),
        adminService.getOrganizations(),
        adminService.getEvents(),
      ]);
      setStats(dash);
      setOrganizations(orgs);
      setEvents(evs);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOrgToggle = async (org) => {
    setError('');
    setSuccess('');
    setBusyId(`org-${org.id}`);
    try {
      if (org.active) {
        await adminService.deactivateOrganization(org.id);
        setSuccess(`Organization "${org.name}" deactivated.`);
      } else {
        await adminService.activateOrganization(org.id);
        setSuccess(`Organization "${org.name}" activated.`);
      }
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleTakeDown = async (ev) => {
    if (!window.confirm(`Take down "${ev.title}"? It will be hidden from the public immediately.`)) return;
    setError('');
    setSuccess('');
    setBusyId(`ev-${ev.id}`);
    try {
      await adminService.takeDownEvent(ev.id);
      setSuccess(`Event "${ev.title}" taken down.`);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (ev) => {
    setError('');
    setSuccess('');
    setBusyId(`ev-${ev.id}`);
    try {
      await adminService.restoreEvent(ev.id);
      setSuccess(`Event "${ev.title}" restored to Draft status.`);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  if (loading) return <LoadingSpinner label="Loading platform admin console..." />;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <header
        style={{
          background: '#0f172a',
          color: '#ffffff',
          padding: '0 1.5rem',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontWeight: 800, fontSize: '1.08rem' }}>
          <ShieldCheck size={20} color="#fbbf24" />
          <span>EventCraft Platform Admin</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{user?.email}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      <main className="container" style={{ padding: '2rem 1.25rem' }}>
        <AlertBanner type="error" message={error} onClose={() => setError('')} />
        <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />

        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Organizations</div>
              <div className="stat-value">{stats?.totalOrganizations ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
              <Building2 size={22} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Active Organizations</div>
              <div className="stat-value">{stats?.activeOrganizations ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
              <CheckCircle2 size={22} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Events</div>
              <div className="stat-value">{stats?.totalEvents ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
              <Calendar size={22} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Platform Registrations</div>
              <div className="stat-value">{stats?.totalRegistrations ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
              <Users size={22} />
            </div>
          </div>
        </div>

        <div className="tabs-bar">
          <button
            type="button"
            className={`tab-link ${tab === 'organizations' ? 'active' : ''}`}
            onClick={() => setTab('organizations')}
          >
            <Building2 size={16} /> Organizations ({organizations.length})
          </button>
          <button
            type="button"
            className={`tab-link ${tab === 'events' ? 'active' : ''}`}
            onClick={() => setTab('events')}
          >
            <Calendar size={16} /> All Platform Events ({events.length})
          </button>
        </div>

        {tab === 'organizations' && (
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Organization</th>
                    <th>Contact</th>
                    <th>Events</th>
                    <th>Registrations</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {organizations.map((org) => (
                    <tr key={org.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{org.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>ID #{org.id}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.86rem' }}>{org.email}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{org.phone}</div>
                      </td>
                      <td>{org.eventCount}</td>
                      <td>{org.registrationCount}</td>
                      <td>
                        <StatusBadge status={org.active ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${org.active ? 'btn-outline-danger' : 'btn-success'}`}
                          disabled={busyId === `org-${org.id}`}
                          onClick={() => handleOrgToggle(org)}
                        >
                          {org.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'events' && (
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Organization</th>
                    <th>Date &amp; Type</th>
                    <th>Registrations</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Moderation</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{ev.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>/event/{ev.slug}</div>
                      </td>
                      <td style={{ fontSize: '0.88rem', fontWeight: 600 }}>{ev.organizationName}</td>
                      <td>
                        <div style={{ fontSize: '0.85rem' }}>{formatDate(ev.eventDate)}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ev.eventType}</div>
                      </td>
                      <td>
                        {ev.totalRegistrations} / {ev.maxCapacity}
                      </td>
                      <td>
                        <StatusBadge status={ev.status} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {ev.status === 'TAKEN_DOWN' ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={busyId === `ev-${ev.id}`}
                            onClick={() => handleRestore(ev)}
                          >
                            <RotateCcw size={14} /> Restore
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={busyId === `ev-${ev.id}`}
                            onClick={() => handleTakeDown(ev)}
                          >
                            <Ban size={14} /> Take Down
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

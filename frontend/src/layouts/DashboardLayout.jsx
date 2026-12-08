import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  LayoutDashboard,
  Calendar,
  PlusCircle,
  Users,
  Building2,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveMediaUrl } from '../utils/formatters';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, end: true },
    { to: '/dashboard/events', label: 'My Events', icon: <Calendar size={18} /> },
    { to: '/dashboard/events/new', label: 'Create Event', icon: <PlusCircle size={18} /> },
    { to: '/dashboard/registrations', label: 'Registrations', icon: <Users size={18} /> },
    { to: '/dashboard/profile', label: 'Profile', icon: <Building2 size={18} /> },
  ];

  const orgInitials = (user?.name || 'ORG').slice(0, 2).toUpperCase();

  return (
    <div className="dashboard-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="brand-logo" style={{ color: '#ffffff' }}>
            <span className="brand-mark">
              <CalendarDays size={18} />
            </span>
            <span>EventCraft</span>
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-btn"
            style={{ color: '#cbd5e1' }}
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-org-card">
          {user?.logoUrl ? (
            <img
              src={resolveMediaUrl(user.logoUrl)}
              alt={user.name}
              className="sidebar-org-avatar"
            />
          ) : (
            <div className="sidebar-org-avatar">{orgInitials}</div>
          )}
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#ffffff',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.name || 'Organization'}
            </div>
            <div
              style={{
                fontSize: '0.74rem',
                color: '#94a3b8',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.email || ''}
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-link" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              Organization Workspace
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Link to="/" className="btn btn-ghost btn-sm">
              <ExternalLink size={15} />
              Public Directory
            </Link>
            <Link to="/dashboard/events/new" className="btn btn-primary btn-sm">
              <PlusCircle size={15} />
              New Event
            </Link>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

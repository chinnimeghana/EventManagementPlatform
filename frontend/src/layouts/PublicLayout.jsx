import { Link, Outlet } from 'react-router-dom';
import { CalendarDays, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { isOrganization, isAdmin } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="public-header">
        <div className="container public-header-inner">
          <Link to="/" className="brand-logo">
            <span className="brand-mark">
              <CalendarDays size={18} />
            </span>
            <span>EventCraft</span>
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-ghost btn-sm">
              Explore Events
            </Link>
            {isOrganization ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Organizer Dashboard
              </Link>
            ) : isAdmin ? (
              <Link to="/admin/dashboard" className="btn btn-primary btn-sm">
                Admin Console
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Organization Login
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Create Organization
                </Link>
                <Link
                  to="/admin/login"
                  className="btn btn-secondary btn-sm"
                  title="Platform Administrator Login"
                >
                  <ShieldCheck size={15} />
                  Admin
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-surface)',
          padding: '1.5rem 0',
          marginTop: '3rem',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>© {new Date().getFullYear()} EventCraft — Event Management &amp; Registration Platform</span>
          <span>Built with Spring Boot, MySQL &amp; React</span>
        </div>
      </footer>
    </div>
  );
}

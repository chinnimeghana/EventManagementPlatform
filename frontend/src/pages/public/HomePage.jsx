import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Sparkles,
  Layout,
  ClipboardList,
  Ticket,
  ArrowRight,
  Users,
} from 'lucide-react';
import { publicService } from '../../services/publicService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime, resolveMediaUrl } from '../../utils/formatters';

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await publicService.getPublishedEvents();
        if (active) setEvents(data);
      } catch {
        // Public page still renders marketing overview if backend is offline
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
          color: '#ffffff',
          padding: '4.5rem 0',
        }}
      >
        <div className="container" style={{ maxWidth: 1080 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.35rem 0.9rem',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.12)',
              fontSize: '0.82rem',
              fontWeight: 600,
              marginBottom: '1rem',
            }}
          >
            <Sparkles size={15} /> Multi-Tenant SaaS Event Platform
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(2.1rem, 4.5vw, 3.25rem)',
              fontWeight: 800,
              lineHeight: 1.12,
              maxWidth: 780,
            }}
          >
            Build Custom Event Pages &amp; Manage Free Registrations Without Code
          </h1>
          <p
            style={{
              margin: '1.1rem 0 1.75rem',
              fontSize: '1.08rem',
              color: '#cbd5e1',
              maxWidth: 660,
              lineHeight: 1.65,
            }}
          >
            Design branded public event landing pages, configure dynamic participant forms, control ticket capacity safely, and export attendees in seconds.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn btn-primary btn-lg">
              Start Hosting Events <ArrowRight size={17} />
            </Link>
            <a
              href="#published-events"
              className="btn btn-secondary btn-lg"
              style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.25)' }}
            >
              Browse Live Events
            </a>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="container" style={{ padding: '3rem 1.25rem 1.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.25rem',
          }}
        >
          <div className="card">
            <div className="card-body">
              <div className="stat-icon" style={{ background: '#eef2ff', color: '#4f46e5', marginBottom: '0.85rem' }}>
                <Layout size={22} />
              </div>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', fontWeight: 700 }}>
                No-Code Landing Page Builder
              </h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Customize colors, typography, banners, speakers, schedules, sponsors, and FAQs with live preview.
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="stat-icon" style={{ background: '#e0f2fe', color: '#0284c7', marginBottom: '0.85rem' }}>
                <ClipboardList size={22} />
              </div>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', fontWeight: 700 }}>
                Dynamic Registration Forms
              </h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Add custom text, dropdown, radio, checkbox, email, phone, and date fields tailored to every event.
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="stat-icon" style={{ background: '#ecfdf5', color: '#10b981', marginBottom: '0.85rem' }}>
                <Ticket size={22} />
              </div>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', fontWeight: 700 }}>
                Zero-Overbooking Ticketing
              </h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Create free ticket tiers with registration windows, seat limits, instant IDs, and CSV participant export.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Published Events Directory */}
      <section id="published-events" className="container" style={{ padding: '2rem 1.25rem 3rem' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>Upcoming Published Events</h2>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>
            Open any event page below to view details and register for free—no account required.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading published events..." />
        ) : events.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <h3 style={{ margin: '0 0 0.4rem' }}>No Published Events Yet</h3>
              <p style={{ margin: '0 0 1rem', color: 'var(--text-muted)' }}>
                Be the first organization to publish an event on EventCraft!
              </p>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Register Organization
              </Link>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {events.map((ev) => (
              <div
                key={ev.id}
                className="card"
                style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div
                    style={{
                      height: 150,
                      background: ev.bannerUrl
                        ? `url(${resolveMediaUrl(ev.bannerUrl)}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #4f46e5, #0ea5e9)',
                      position: 'relative',
                    }}
                  >
                    <span
                      className="badge badge-neutral"
                      style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.92)' }}
                    >
                      {ev.category}
                    </span>
                  </div>
                  <div className="card-body">
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary)', marginBottom: 4 }}>
                      {ev.organizationName}
                    </div>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.12rem', fontWeight: 800 }}>
                      {ev.title}
                    </h3>
                    <p
                      style={{
                        margin: '0 0 0.9rem',
                        color: 'var(--text-secondary)',
                        fontSize: '0.88rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {ev.description}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Calendar size={14} /> {formatDate(ev.eventDate)} · {formatTime(ev.startTime)}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <MapPin size={14} /> {ev.venue || ev.eventType}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Users size={14} /> {ev.remainingSeats} seats remaining
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ padding: '0 1.35rem 1.25rem' }}>
                  <Link to={`/event/${ev.slug}`} className="btn btn-primary" style={{ width: '100%' }}>
                    View Event &amp; Register <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

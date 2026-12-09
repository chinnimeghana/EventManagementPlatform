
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
  CheckCircle2,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
} from 'lucide-react';
import { publicService } from '../../services/publicService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime, resolveMediaUrl } from '../../utils/formatters';

const features = [
  {
    icon: Layout,
    number: '01',
    title: 'Beautiful Event Pages',
    description:
      'Create branded event landing pages with custom banners, colors, schedules, speakers and FAQs.',
    color: '#6759e8',
    background: '#f0edff',
  },
  {
    icon: ClipboardList,
    number: '02',
    title: 'Smart Registration Forms',
    description:
      'Build flexible registration forms using text, email, dropdown, radio, checkbox and date fields.',
    color: '#0788b5',
    background: '#e8f7fc',
  },
  {
    icon: Ticket,
    number: '03',
    title: 'Simple Ticket Management',
    description:
      'Set free ticket categories, manage seat capacity and export participant details with ease.',
    color: '#0b9870',
    background: '#e8f8f1',
  },
];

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
        // Keep the homepage available if the backend is offline.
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
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-glow home-glow-one" />
        <div className="home-hero-glow home-glow-two" />

        <div className="container home-hero-inner">
          <div className="home-hero-content">
            <div className="home-eyebrow">
              <Sparkles size={15} />
              EVENT MANAGEMENT, SIMPLIFIED
            </div>

            <h1>
              Bring your events
              <span> to life.</span>
            </h1>

            <p className="home-hero-description">
              Everything you need to create stunning event pages, collect
              registrations and manage attendees — all in one place.
            </p>

            <div className="home-hero-actions">
              <Link to="/signup" className="home-primary-btn">
                Start Hosting <ArrowRight size={17} />
              </Link>

              <a href="#published-events" className="home-outline-btn">
                Explore Events
              </a>
            </div>

            <div className="home-trust-points">
              <span><CheckCircle2 size={16} /> Easy event creation</span>
              <span><CheckCircle2 size={16} /> Free registrations</span>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="preview-window">
              <div className="preview-topbar">
                <div className="preview-dots">
                  <i /><i /><i />
                </div>
                <span>EVENTCRAFT DASHBOARD</span>
              </div>

              <div className="preview-content">
                <div className="preview-welcome">
                  <div>
                    <span className="preview-muted">YOUR WORKSPACE</span>
                    <h3>Event overview</h3>
                  </div>
                  <span className="preview-avatar">EC</span>
                </div>

                <div className="preview-stats">
                  <div className="preview-stat">
                    <span className="preview-stat-icon purple">
                      <CalendarDays size={18} />
                    </span>
                    <span className="preview-muted">Events</span>
                    <strong>Manage</strong>
                  </div>
                  <div className="preview-stat">
                    <span className="preview-stat-icon blue">
                      <Users size={18} />
                    </span>
                    <span className="preview-muted">Participants</span>
                    <strong>Track</strong>
                  </div>
                </div>

                <div className="preview-event">
                  <div className="preview-event-banner">
                    <span>FEATURED EVENT</span>
                    <Sparkles size={20} />
                  </div>
                  <div className="preview-event-info">
                    <div>
                      <span className="preview-muted">EVENT MANAGEMENT</span>
                      <h4>Create something memorable</h4>
                    </div>
                    <span className="preview-event-arrow">
                      <ArrowRight size={17} />
                    </span>
                  </div>
                </div>

                <div className="preview-bottom">
                  <span><CheckCircle2 size={15} /> All in one workspace</span>
                  <ChartNoAxesColumnIncreasing size={19} />
                </div>
              </div>
            </div>

            <div className="floating-note">
              <span className="floating-note-icon">
                <Ticket size={19} />
              </span>
              <span>
                <strong>Easy registrations</strong>
                <small>Made simple with EventCraft</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-features-section">
        <div className="container">
          <div className="home-section-heading">
            <span className="home-section-label">WHAT YOU CAN DO</span>
            <h2>Everything your event needs</h2>
            <p>
              Powerful tools to take your event from an idea to a successful
              experience.
            </p>
          </div>

          <div className="home-features-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article className="home-feature-card" key={feature.number}>
                  <div className="home-feature-top">
                    <span
                      className="home-feature-icon"
                      style={{
                        color: feature.color,
                        background: feature.background,
                      }}
                    >
                      <Icon size={23} />
                    </span>
                    <span className="home-feature-number">{feature.number}</span>
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <div className="home-feature-line" />
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="published-events" className="home-events-section">
        <div className="container">
          <div className="home-events-heading">
            <div>
              <span className="home-section-label">DISCOVER & PARTICIPATE</span>
              <h2>Explore upcoming events</h2>
              <p>Find an event that interests you and reserve your spot.</p>
            </div>
            <span className="home-events-icon">
              <CalendarDays size={25} />
            </span>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading published events..." />
          ) : events.length === 0 ? (
            <div className="home-empty-state">
              <span className="home-empty-icon">
                <Calendar size={28} />
              </span>
              <h3>No published events yet</h3>
              <p>
                Be the first organization to create and publish an event on
                EventCraft.
              </p>
              <Link to="/signup" className="home-primary-btn">
                Create an Event <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="home-events-grid">
              {events.map((ev) => (
                <article className="home-event-card" key={ev.id}>
                  <div
                    className="home-event-banner"
                    style={{
                      background: ev.bannerUrl
                        ? `url(${resolveMediaUrl(ev.bannerUrl)}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #5145cd, #1598bd)',
                    }}
                  >
                    <span className="home-event-category">
                      {ev.category}
                    </span>
                  </div>

                  <div className="home-event-body">
                    <span className="home-event-org">
                      {ev.organizationName}
                    </span>

                    <h3>{ev.title}</h3>

                    <p className="home-event-description">
                      {ev.description}
                    </p>

                    <div className="home-event-details">
                      <span>
                        <Calendar size={15} />
                        {formatDate(ev.eventDate)} · {formatTime(ev.startTime)}
                      </span>
                      <span>
                        <MapPin size={15} />
                        {ev.venue || ev.eventType}
                      </span>
                      <span>
                        <Users size={15} />
                        {ev.remainingSeats} seats remaining
                      </span>
                    </div>

                    <Link
                      to={`/event/${ev.slug}`}
                      className="home-event-button"
                    >
                      View Event & Register <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

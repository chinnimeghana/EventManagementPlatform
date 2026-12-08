import {
  Calendar,
  Clock,
  MapPin,
  Video,
  CheckCircle2,
  Mail,
  Phone,
  Globe,
  HelpCircle,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { formatDate, formatTime, resolveMediaUrl } from '../../utils/formatters';

export default function LandingPageRenderer({
  event,
  landingPage,
  ticketCategories = [],
  registrationOpen = true,
  registrationClosedReason = '',
  onRegisterClick = null,
  isPreview = false,
}) {
  const lp = landingPage || {};
  const primary = lp.primaryColor || '#4F46E5';
  const secondary = lp.secondaryColor || '#0EA5E9';
  const bg = lp.backgroundColor || '#F8FAFC';
  const fontFamily = lp.fontFamily || 'Inter';
  const btnRadius =
    lp.buttonStyle === 'PILL' ? '999px' : lp.buttonStyle === 'SQUARE' ? '4px' : '10px';
  const template = lp.templateName || 'MODERN_SAAS';

  const bannerUrl = resolveMediaUrl(lp.bannerUrl || event?.bannerUrl || '');
  const logoUrl = resolveMediaUrl(event?.logoUrl || event?.organizationLogoUrl || '');
  const highlights = Array.isArray(lp.highlights) ? lp.highlights.filter(Boolean) : [];
  const gallery = Array.isArray(lp.galleryImages) ? lp.galleryImages.filter(Boolean) : [];
  const sections = Array.isArray(lp.sections)
    ? lp.sections.filter((s) => s.visible !== false)
    : [];

  const heroGradient =
    template === 'DARK_EXECUTIVE'
      ? `linear-gradient(135deg, #0f172a 0%, #1e293b 55%, ${primary} 100%)`
      : template === 'MINIMAL_CLEAN'
      ? `linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)`
      : `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`;

  const isLightHero = template === 'MINIMAL_CLEAN';
  const heroTextColor = isLightHero ? '#0f172a' : '#ffffff';

  return (
    <div
      style={{
        backgroundColor: bg,
        fontFamily: `'${fontFamily}', Inter, sans-serif`,
        color: '#0f172a',
        minHeight: isPreview ? 'auto' : '100%',
      }}
    >
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          background: heroGradient,
          color: heroTextColor,
          padding: isPreview ? '2.5rem 1.5rem' : '4.5rem 1.5rem',
          overflow: 'hidden',
        }}
      >
        {bannerUrl && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${bannerUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: isLightHero ? 0.14 : 0.25,
            }}
          />
        )}

        <div
          style={{
            position: 'relative',
            maxWidth: 1080,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {logoUrl && (
              <img
                src={logoUrl}
                alt={event?.title}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  objectFit: 'cover',
                  border: '2px solid rgba(255,255,255,0.4)',
                  background: '#fff',
                }}
              />
            )}
            <span
              style={{
                padding: '0.3rem 0.85rem',
                borderRadius: 999,
                fontSize: '0.78rem',
                fontWeight: 700,
                background: isLightHero ? `${primary}18` : 'rgba(255,255,255,0.18)',
                color: isLightHero ? primary : '#ffffff',
                border: isLightHero ? `1px solid ${primary}33` : '1px solid rgba(255,255,255,0.28)',
              }}
            >
              {event?.category || 'Event'} · {event?.eventType || 'OFFLINE'}
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: isPreview ? '2rem' : 'clamp(2rem, 4vw, 3.1rem)',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            {lp.heroHeading || event?.title || 'Event Title'}
          </h1>

          {(lp.heroSubheading || event?.description) && (
            <p
              style={{
                margin: 0,
                fontSize: isPreview ? '1rem' : '1.15rem',
                maxWidth: 740,
                opacity: isLightHero ? 0.82 : 0.92,
                lineHeight: 1.6,
              }}
            >
              {lp.heroSubheading || event?.description}
            </p>
          )}

          {/* Key Meta Pills */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem 1.5rem',
              fontSize: '0.92rem',
              fontWeight: 500,
              marginTop: '0.25rem',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Calendar size={17} /> {formatDate(event?.eventDate)}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Clock size={17} /> {formatTime(event?.startTime)} – {formatTime(event?.endTime)}
            </span>
            {event?.venue && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={17} /> {event.venue}
              </span>
            )}
            {event?.eventType !== 'OFFLINE' && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Video size={17} /> Online Access Included
              </span>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Users size={17} /> {event?.remainingSeats ?? 0} seats remaining
            </span>
          </div>

          {lp.showHeroCta !== false && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              {registrationOpen ? (
                <button
                  type="button"
                  onClick={onRegisterClick}
                  style={{
                    backgroundColor: isLightHero ? primary : '#ffffff',
                    color: isLightHero ? '#ffffff' : primary,
                    border: 'none',
                    borderRadius: btnRadius,
                    padding: '0.85rem 1.75rem',
                    fontSize: '0.98rem',
                    fontWeight: 700,
                    cursor: onRegisterClick ? 'pointer' : 'default',
                    boxShadow: '0 8px 20px rgba(15,23,42,0.16)',
                  }}
                >
                  Register Now (Free)
                </button>
              ) : (
                <span
                  style={{
                    padding: '0.75rem 1.25rem',
                    borderRadius: btnRadius,
                    background: 'rgba(239, 68, 68, 0.9)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                  }}
                >
                  {registrationClosedReason || 'Registrations Closed'}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Highlights Strip */}
      {highlights.length > 0 && (
        <section style={{ maxWidth: 1080, margin: '2rem auto 0', padding: '0 1.5rem' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
            }}
          >
            {highlights.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: '1rem 1.15rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  boxShadow: '0 2px 8px rgba(15,23,42,0.04)',
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    background: `${primary}18`,
                    color: primary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Sparkles size={16} />
                </span>
                <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* About Overview Block */}
      {lp.aboutContent && (
        <section style={{ maxWidth: 1080, margin: '2.5rem auto 0', padding: '0 1.5rem' }}>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 16,
              padding: '1.75rem',
              boxShadow: '0 2px 10px rgba(15,23,42,0.04)',
            }}
          >
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.45rem', fontWeight: 800, color: primary }}>
              {lp.aboutHeading || `About ${event?.title || 'the Event'}`}
            </h2>
            <p style={{ margin: 0, color: '#334155', lineHeight: 1.75, whiteSpace: 'pre-line' }}>
              {lp.aboutContent}
            </p>
          </div>
        </section>
      )}

      {/* Gallery Images */}
      {gallery.length > 0 && (
        <section style={{ maxWidth: 1080, margin: '2rem auto 0', padding: '0 1.5rem' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
            }}
          >
            {gallery.map((imgUrl, idx) => (
              <img
                key={idx}
                src={resolveMediaUrl(imgUrl)}
                alt={`Event gallery ${idx + 1}`}
                style={{
                  width: '100%',
                  height: 180,
                  objectFit: 'cover',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Dynamic Page Sections */}
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '1rem 1.5rem 2.5rem' }}>
        {sections.map((section) => (
          <SectionBlock
            key={section.id}
            section={section}
            primary={primary}
            secondary={secondary}
            event={event}
          />
        ))}

        {/* Ticket Categories Summary */}
        {ticketCategories.length > 0 && (
          <section style={{ marginTop: '2.5rem' }}>
            <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.5rem', fontWeight: 800 }}>
              Passes &amp; Availability
            </h2>
            <p style={{ margin: '0 0 1.15rem', color: '#64748b', fontSize: '0.95rem' }}>
              All passes are free. Select your preferred pass below to register.
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem',
              }}
            >
              {ticketCategories.map((tc) => (
                <div
                  key={tc.id}
                  style={{
                    background: '#ffffff',
                    border: `1px solid ${tc.availableForRegistration ? `${primary}40` : '#e2e8f0'}`,
                    borderRadius: 14,
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Ticket size={17} color={primary} /> {tc.name}
                      </span>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.6rem',
                          borderRadius: 999,
                          background: tc.availableForRegistration ? '#ecfdf5' : '#fef2f2',
                          color: tc.availableForRegistration ? '#065f46' : '#991b1b',
                        }}
                      >
                        {tc.availableForRegistration ? 'FREE' : tc.availabilityReason || 'Unavailable'}
                      </span>
                    </div>
                    {tc.description && (
                      <p style={{ margin: '0.5rem 0 0', fontSize: '0.88rem', color: '#475569' }}>
                        {tc.description}
                      </p>
                    )}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: '0.65rem' }}>
                    <strong>{tc.remainingQuantity}</strong> of {tc.totalQuantity} seats left
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function SectionBlock({ section, primary, secondary, event }) {
  const c = section.content || {};

  return (
    <section
      style={{
        marginTop: '2.25rem',
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 16,
        padding: '1.75rem',
        boxShadow: '0 2px 10px rgba(15,23,42,0.03)',
      }}
    >
      <div style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>
          {section.title}
        </h2>
        {section.subtitle && (
          <p style={{ margin: '0.3rem 0 0', color: '#64748b', fontSize: '0.94rem' }}>
            {section.subtitle}
          </p>
        )}
      </div>

      {section.sectionType === 'ABOUT' && (
        <div style={{ display: 'grid', gridTemplateColumns: c.imageUrl ? 'repeat(auto-fit, minmax(260px, 1fr))' : '1fr', gap: '1.5rem', alignItems: 'center' }}>
          <p style={{ margin: 0, color: '#334155', lineHeight: 1.75, whiteSpace: 'pre-line' }}>
            {c.text || event?.description || ''}
          </p>
          {c.imageUrl && (
            <img
              src={resolveMediaUrl(c.imageUrl)}
              alt={section.title}
              style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 12 }}
            />
          )}
        </div>
      )}

      {section.sectionType === 'SCHEDULE' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {(c.items || []).map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '150px minmax(0, 1fr)',
                gap: '1rem',
                padding: '0.95rem 1.1rem',
                borderRadius: 12,
                background: '#f8fafc',
                borderLeft: `4px solid ${primary}`,
              }}
            >
              <div style={{ fontWeight: 700, color: primary, fontSize: '0.9rem' }}>
                {item.time || 'TBA'}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>{item.title}</div>
                {item.speaker && (
                  <div style={{ fontSize: '0.84rem', color: secondary, fontWeight: 600, marginTop: 2 }}>
                    {item.speaker}
                  </div>
                )}
                {item.description && (
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: '#475569' }}>
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {section.sectionType === 'SPEAKERS' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {(c.items || []).map((sp, idx) => (
            <div
              key={idx}
              style={{
                padding: '1.15rem',
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                textAlign: 'center',
              }}
            >
              {sp.photoUrl ? (
                <img
                  src={resolveMediaUrl(sp.photoUrl)}
                  alt={sp.name}
                  style={{ width: 76, height: 76, borderRadius: '50%', objectFit: 'cover', marginBottom: '0.65rem' }}
                />
              ) : (
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    background: `${primary}18`,
                    color: primary,
                    fontWeight: 800,
                    fontSize: '1.25rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.65rem',
                  }}
                >
                  {(sp.name || 'S').slice(0, 2).toUpperCase()}
                </div>
              )}
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>{sp.name}</div>
              <div style={{ fontSize: '0.84rem', color: primary, fontWeight: 600 }}>{sp.role}</div>
              {sp.company && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{sp.company}</div>}
              {sp.bio && <p style={{ margin: '0.5rem 0 0', fontSize: '0.84rem', color: '#475569' }}>{sp.bio}</p>}
            </div>
          ))}
        </div>
      )}

      {section.sectionType === 'SPONSORS' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          {(c.items || []).map((sponsor, idx) => (
            <div
              key={idx}
              style={{
                padding: '1.1rem',
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              {sponsor.logoUrl && (
                <img
                  src={resolveMediaUrl(sponsor.logoUrl)}
                  alt={sponsor.name}
                  style={{ maxHeight: 54, maxWidth: '100%', objectFit: 'contain' }}
                />
              )}
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{sponsor.name}</div>
              {sponsor.tier && (
                <span
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.55rem',
                    borderRadius: 999,
                    background: `${secondary}20`,
                    color: secondary,
                  }}
                >
                  {sponsor.tier}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {section.sectionType === 'VENUE' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 700, marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={17} color={primary} /> {c.venueName || event?.venue || 'Venue'}
            </div>
            <p style={{ margin: 0, color: '#475569', fontSize: '0.92rem' }}>
              {c.address || event?.locationAddress || 'Address details will be shared with registered attendees.'}
            </p>
          </div>
          {c.directions && (
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.25rem' }}>
                Directions &amp; Parking
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>{c.directions}</p>
            </div>
          )}
        </div>
      )}

      {section.sectionType === 'FAQS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {(c.items || []).map((faq, idx) => (
            <div
              key={idx}
              style={{
                padding: '1rem 1.15rem',
                borderRadius: 12,
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
                <HelpCircle size={16} color={primary} /> {faq.question}
              </div>
              <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>{faq.answer}</p>
            </div>
          ))}
        </div>
      )}

      {section.sectionType === 'CONTACT' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.94rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={17} color={primary} />
            <strong>Organizer:</strong> {c.organizer || event?.organizerName}
          </div>
          {(c.email || event?.contactEmail) && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={17} color={primary} />
              <a href={`mailto:${c.email || event?.contactEmail}`} style={{ color: primary, fontWeight: 600 }}>
                {c.email || event?.contactEmail}
              </a>
            </div>
          )}
          {(c.phone || event?.contactPhone) && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={17} color={primary} />
              <span>{c.phone || event?.contactPhone}</span>
            </div>
          )}
          {c.website && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Globe size={17} color={primary} />
              <a href={c.website} target="_blank" rel="noreferrer" style={{ color: primary }}>
                {c.website}
              </a>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

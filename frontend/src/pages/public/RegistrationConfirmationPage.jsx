import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, Mail, Printer } from 'lucide-react';
import { publicService } from '../../services/publicService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import { formatDateTime, getApiErrorMessage } from '../../utils/formatters';

export default function RegistrationConfirmationPage() {
  const { registrationCode } = useParams();
  const location = useLocation();
  const [confirmation, setConfirmation] = useState(location.state?.confirmation || null);
  const [loading, setLoading] = useState(!location.state?.confirmation);
  const [error, setError] = useState('');

  useEffect(() => {
    if (confirmation) return;
    let active = true;
    async function load() {
      try {
        const data = await publicService.getConfirmation(registrationCode);
        if (active) setConfirmation(data);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Confirmation record not found.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [registrationCode, confirmation]);

  if (loading) return <LoadingSpinner label="Loading registration confirmation..." />;

  if (error || !confirmation) {
    return (
      <div className="container" style={{ maxWidth: 640, padding: '3rem 1.25rem' }}>
        <AlertBanner type="error" message={error || 'Confirmation not found.'} />
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 720, padding: '3rem 1.25rem' }}>
      <div className="card">
        <div className="card-body" style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'var(--success-bg)',
                color: 'var(--success)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.85rem',
              }}
            >
              <CheckCircle2 size={32} />
            </div>
            <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800 }}>
              Registration Confirmed!
            </h1>
            <p style={{ margin: '0.4rem 0 0', color: 'var(--text-muted)' }}>
              You are registered for <strong>{confirmation.eventTitle}</strong>.
            </p>
          </div>

          <div
            style={{
              background: 'var(--primary-light)',
              border: '1px solid #c7d2fe',
              borderRadius: 12,
              padding: '1rem',
              textAlign: 'center',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
              Unique Registration ID
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '0.04em', marginTop: 4 }}>
              {confirmation.registrationCode}
            </div>
          </div>

          <div className="form-grid-2" style={{ background: 'var(--bg-page)', padding: '1.15rem', borderRadius: 12, marginBottom: '1.25rem' }}>
            <div>
              <div className="stat-label">Participant Name</div>
              <div style={{ fontWeight: 700 }}>{confirmation.participantName}</div>
            </div>
            <div>
              <div className="stat-label">Ticket Pass</div>
              <div style={{ fontWeight: 700 }}>{confirmation.ticketCategoryName} (Free)</div>
            </div>
            <div>
              <div className="stat-label">Email</div>
              <div>{confirmation.participantEmail}</div>
            </div>
            <div>
              <div className="stat-label">Phone</div>
              <div>{confirmation.participantPhone}</div>
            </div>
            <div>
              <div className="stat-label">Status</div>
              <span className="badge badge-success">{confirmation.status}</span>
            </div>
            <div>
              <div className="stat-label">Registered At</div>
              <div>{formatDateTime(confirmation.registeredAt)}</div>
            </div>
          </div>

          {confirmation.answers?.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.65rem', fontSize: '1rem', fontWeight: 700 }}>
                Submitted Details
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {confirmation.answers.map((ans, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      padding: '0.55rem 0.8rem',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      fontSize: '0.88rem',
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{ans.fieldLabel}</span>
                    <span style={{ fontWeight: 500 }}>{ans.answerValue || '-'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="alert alert-info" style={{ fontSize: '0.85rem' }}>
            <Mail size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              {confirmation.emailNotificationSent
                ? `A confirmation email has been sent to ${confirmation.participantEmail}.`
                : 'Please save or print your Registration ID above for event check-in.'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
            <Link to={`/event/${confirmation.eventSlug}`} className="btn btn-secondary">
              <ArrowLeft size={15} /> Back to Event Page
            </Link>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={15} /> Print Pass
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

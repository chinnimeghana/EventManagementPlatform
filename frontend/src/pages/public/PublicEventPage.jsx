import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { publicService } from '../../services/publicService';
import LandingPageRenderer from '../../components/landing/LandingPageRenderer';
import DynamicRegistrationForm from '../../components/registration/DynamicRegistrationForm';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getApiErrorMessage } from '../../utils/formatters';

export default function PublicEventPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setNotFoundError('');
      try {
        const data = await publicService.getEventBySlug(slug);
        if (active) setDetail(data);
      } catch (err) {
        if (active) setNotFoundError(getApiErrorMessage(err, 'Event not found or not published.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const scrollToRegistration = () => {
    const el = document.getElementById('registration-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRegister = async (payload) => {
    setSubmitError('');
    setSubmitting(true);
    try {
      const confirmation = await publicService.registerParticipant(slug, payload);
      navigate(`/registration/confirmation/${confirmation.registrationCode}`, {
        state: { confirmation },
      });
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Unable to complete registration.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading event page..." />;

  if (notFoundError || !detail) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center', maxWidth: 560 }}>
        <div className="card card-body">
          <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem' }}>Event Unavailable</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            {notFoundError || 'This event could not be found or has not been published yet.'}
          </p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Events Directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: detail.landingPage?.backgroundColor || '#F8FAFC', paddingBottom: '3rem' }}>
      <LandingPageRenderer
        event={detail.event}
        landingPage={detail.landingPage}
        ticketCategories={detail.ticketCategories}
        registrationOpen={detail.registrationOpen}
        registrationClosedReason={detail.registrationClosedReason}
        onRegisterClick={scrollToRegistration}
      />

      <div style={{ maxWidth: 880, margin: '0 auto', padding: '0 1.5rem' }}>
        <DynamicRegistrationForm
          ticketCategories={detail.ticketCategories}
          fields={detail.registrationFields}
          registrationOpen={detail.registrationOpen}
          registrationClosedReason={detail.registrationClosedReason}
          onSubmit={handleRegister}
          submitting={submitting}
          serverError={submitError}
          primaryColor={detail.landingPage?.primaryColor || '#4F46E5'}
        />
      </div>
    </div>
  );
}

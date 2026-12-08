import { useState } from 'react';
import { Ticket, CheckCircle2 } from 'lucide-react';
import AlertBanner from '../common/AlertBanner';
import { isValidEmail, isValidPhone, validateDynamicAnswers } from '../../utils/validators';

export default function DynamicRegistrationForm({
  ticketCategories = [],
  fields = [],
  registrationOpen = true,
  registrationClosedReason = '',
  onSubmit,
  submitting = false,
  serverError = '',
  isPreview = false,
  primaryColor = '#4F46E5',
}) {
  const firstAvailable = ticketCategories.find((t) => t.availableForRegistration);
  const [ticketCategoryId, setTicketCategoryId] = useState(firstAvailable?.id || '');
  const [participantName, setParticipantName] = useState('');
  const [participantEmail, setParticipantEmail] = useState('');
  const [participantPhone, setParticipantPhone] = useState('');
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  const selectedTicketId =
    ticketCategoryId || firstAvailable?.id || '';

  const handleAnswerChange = (fieldId, val) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: val }));
  };

  const handleCheckboxToggle = (fieldId, option) => {
    const current = answers[fieldId]
      ? String(answers[fieldId])
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const exists = current.includes(option);
    const next = exists ? current.filter((x) => x !== option) : [...current, option];
    handleAnswerChange(fieldId, next.join(', '));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isPreview) return;

    const nextErrors = {};
    if (!selectedTicketId) {
      nextErrors.ticketCategoryId = 'Please select an available ticket category.';
    }
    if (!participantName.trim() || participantName.trim().length < 2) {
      nextErrors.participantName = 'Full name is required.';
    }
    if (!isValidEmail(participantEmail)) {
      nextErrors.participantEmail = 'Please enter a valid email address.';
    }
    if (!isValidPhone(participantPhone)) {
      nextErrors.participantPhone = 'Please enter a valid phone number.';
    }

    const dynamicErrs = validateDynamicAnswers(fields, answers);
    for (const [fid, msg] of Object.entries(dynamicErrs)) {
      nextErrors[`field_${fid}`] = msg;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      ticketCategoryId: Number(selectedTicketId),
      participantName: participantName.trim(),
      participantEmail: participantEmail.trim(),
      participantPhone: participantPhone.trim(),
      answers,
    });
  };

  if (!registrationOpen && !isPreview) {
    return (
      <div className="card">
        <div className="card-body" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <h3 style={{ margin: '0 0 0.5rem', color: 'var(--danger)' }}>Registrations Closed</h3>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            {registrationClosedReason || 'This event is no longer accepting registrations.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" id="registration-section">
      <div className="card-header">
        <div>
          <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
            Complete Your Registration
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            All passes are free. Instant confirmation ID generated upon submission.
          </p>
        </div>
        {isPreview && <span className="badge badge-primary">Live Form Preview</span>}
      </div>

      <form onSubmit={handleFormSubmit} className="card-body" noValidate>
        <AlertBanner type="error" message={serverError} />

        {/* Ticket Category Selection */}
        <div className="form-group">
          <label className="form-label">
            Select Ticket Pass <span className="form-required">*</span>
          </label>
          {ticketCategories.length === 0 ? (
            <div className="alert alert-warning">
              No ticket categories configured yet.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '0.75rem',
              }}
            >
              {ticketCategories.map((tc) => {
                const disabled = !tc.availableForRegistration && !isPreview;
                const selected = String(selectedTicketId) === String(tc.id);
                return (
                  <button
                    key={tc.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setTicketCategoryId(tc.id)}
                    style={{
                      textAlign: 'left',
                      padding: '0.9rem',
                      borderRadius: 12,
                      border: selected
                        ? `2px solid ${primaryColor}`
                        : '1px solid var(--border-strong)',
                      background: selected ? `${primaryColor}0d` : '#ffffff',
                      cursor: disabled ? 'not-allowed' : 'pointer',
                      opacity: disabled ? 0.55 : 1,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Ticket size={15} color={primaryColor} /> {tc.name}
                      </span>
                      {selected && <CheckCircle2 size={16} color={primaryColor} />}
                    </div>
                    {tc.description && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {tc.description}
                      </div>
                    )}
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, marginTop: 8, color: tc.availableForRegistration ? 'var(--success)' : 'var(--danger)' }}>
                      {tc.availableForRegistration
                        ? `${tc.remainingQuantity} seats left · FREE`
                        : tc.availabilityReason}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          {errors.ticketCategoryId && <div className="form-error">{errors.ticketCategoryId}</div>}
        </div>

        {/* Core Participant Details */}
        <div className="form-grid-3">
          <div className="form-group">
            <label className="form-label">
              Full Name <span className="form-required">*</span>
            </label>
            <input
              type="text"
              className={`form-control ${errors.participantName ? 'is-invalid' : ''}`}
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              placeholder="Jane Doe"
            />
            {errors.participantName && <div className="form-error">{errors.participantName}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Email Address <span className="form-required">*</span>
            </label>
            <input
              type="email"
              className={`form-control ${errors.participantEmail ? 'is-invalid' : ''}`}
              value={participantEmail}
              onChange={(e) => setParticipantEmail(e.target.value)}
              placeholder="jane@example.com"
            />
            {errors.participantEmail && <div className="form-error">{errors.participantEmail}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Phone Number <span className="form-required">*</span>
            </label>
            <input
              type="tel"
              className={`form-control ${errors.participantPhone ? 'is-invalid' : ''}`}
              value={participantPhone}
              onChange={(e) => setParticipantPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
            {errors.participantPhone && <div className="form-error">{errors.participantPhone}</div>}
          </div>
        </div>

        {/* Organizer-Configured Dynamic Fields */}
        {fields.length > 0 && (
          <div style={{ marginTop: '0.5rem' }}>
            {fields.map((field) => {
              const val = answers[field.id] || '';
              const errMsg = errors[`field_${field.id}`];

              return (
                <div className="form-group" key={field.id}>
                  <label className="form-label">
                    {field.label}
                    {field.required && <span className="form-required">*</span>}
                  </label>

                  {field.fieldType === 'SHORT_TEXT' && (
                    <input
                      type="text"
                      className={`form-control ${errMsg ? 'is-invalid' : ''}`}
                      value={val}
                      onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                      placeholder={field.placeholder || ''}
                    />
                  )}

                  {field.fieldType === 'LONG_TEXT' && (
                    <textarea
                      rows={3}
                      className={`form-control ${errMsg ? 'is-invalid' : ''}`}
                      value={val}
                      onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                      placeholder={field.placeholder || ''}
                    />
                  )}

                  {field.fieldType === 'EMAIL' && (
                    <input
                      type="email"
                      className={`form-control ${errMsg ? 'is-invalid' : ''}`}
                      value={val}
                      onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                      placeholder={field.placeholder || 'name@example.com'}
                    />
                  )}

                  {field.fieldType === 'PHONE' && (
                    <input
                      type="tel"
                      className={`form-control ${errMsg ? 'is-invalid' : ''}`}
                      value={val}
                      onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                      placeholder={field.placeholder || '+91 98765 43210'}
                    />
                  )}

                  {field.fieldType === 'NUMBER' && (
                    <input
                      type="number"
                      className={`form-control ${errMsg ? 'is-invalid' : ''}`}
                      value={val}
                      onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                      placeholder={field.placeholder || '0'}
                    />
                  )}

                  {field.fieldType === 'DATE' && (
                    <input
                      type="date"
                      className={`form-control ${errMsg ? 'is-invalid' : ''}`}
                      value={val}
                      onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                    />
                  )}

                  {field.fieldType === 'DROPDOWN' && (
                    <select
                      className={`form-control ${errMsg ? 'is-invalid' : ''}`}
                      value={val}
                      onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                    >
                      <option value="">-- Select an option --</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {field.fieldType === 'RADIO' && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', paddingTop: '0.25rem' }}>
                      {(field.options || []).map((opt) => (
                        <label
                          key={opt}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', cursor: 'pointer' }}
                        >
                          <input
                            type="radio"
                            name={`field_${field.id}`}
                            value={opt}
                            checked={val === opt}
                            onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {field.fieldType === 'CHECKBOX' && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', paddingTop: '0.25rem' }}>
                      {(field.options || []).map((opt) => {
                        const selectedList = String(val)
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                        return (
                          <label
                            key={opt}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', cursor: 'pointer' }}
                          >
                            <input
                              type="checkbox"
                              checked={selectedList.includes(opt)}
                              onChange={() => handleCheckboxToggle(field.id, opt)}
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {errMsg && <div className="form-error">{errMsg}</div>}
                </div>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: '1.25rem' }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', backgroundColor: primaryColor }}
            disabled={submitting || isPreview}
          >
            {isPreview
              ? 'Submit Registration (Disabled in Preview)'
              : submitting
              ? 'Submitting Registration...'
              : 'Confirm Free Registration'}
          </button>
        </div>
      </form>
    </div>
  );
}

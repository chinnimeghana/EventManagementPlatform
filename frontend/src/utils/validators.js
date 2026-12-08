const EMAIL_REGEX = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE_REGEX = /^[+]?[0-9\s()-]{7,20}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test((email || '').trim());
}

export function isValidPhone(phone) {
  return PHONE_REGEX.test((phone || '').trim());
}

export function validateDynamicAnswers(fields, answers) {
  const errors = {};
  for (const field of fields) {
    const raw = answers?.[field.id];
    const value = raw == null ? '' : String(raw).trim();

    if (field.required && !value) {
      errors[field.id] = `${field.label} is required`;
      continue;
    }

    if (!value) continue;

    if (field.fieldType === 'EMAIL' && !isValidEmail(value)) {
      errors[field.id] = 'Please enter a valid email address';
    } else if (field.fieldType === 'PHONE' && !isValidPhone(value)) {
      errors[field.id] = 'Please enter a valid phone number';
    } else if (field.fieldType === 'NUMBER' && Number.isNaN(Number(value))) {
      errors[field.id] = 'Please enter a valid number';
    }
  }
  return errors;
}

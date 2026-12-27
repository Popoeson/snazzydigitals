const SERVICES = ['not-sure', 'bts', 'bts-consultation', 'bts-training', 'web-app', 'digital-promotion', 'corporate-training'];

const email = { required: true, max: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email address' };
const fullName = { required: true, min: 2, max: 100 };

export const schemas = {
  consultation: {
    name: fullName,
    email,
    phone: { min: 7, max: 20, pattern: /^[\d\s+()-]+$/, message: 'Please enter a valid phone number' },
    company: { required: true, min: 2, max: 120 },
    service: { required: true, options: SERVICES },
    message: { max: 2000, multiline: true },
  },
  newsletter: {
    firstName: { required: true, max: 60 },
    lastName: { required: true, max: 60 },
    email,
  },
  brochure: { name: fullName, email },
};

const clean = (value, multiline) => {
  const text = String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '');
  return (multiline ? text : text.replace(/\s+/g, ' ')).trim();
};

export function validate(schema, body) {
  const data = {};
  const fields = {};
  for (const [key, rule] of Object.entries(schema)) {
    let value = clean(body[key], rule.multiline);
    if (key === 'email') value = value.toLowerCase();
    data[key] = value;
    if (!value) {
      if (rule.required) fields[key] = 'This field is required';
    } else if (
      (rule.min && value.length < rule.min) ||
      (rule.max && value.length > rule.max) ||
      (rule.pattern && !rule.pattern.test(value)) ||
      (rule.options && !rule.options.includes(value))
    ) {
      fields[key] = rule.message || 'Please check this field';
    }
  }
  return { data, fields };
}
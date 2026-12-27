import { schemas, validate } from './validate.js';
import { verifyTurnstile } from './turnstile.js';
import { isLimited } from './ratelimit.js';

export const handle = (type) => async (req, res) => {
  const send = (status, error, fields) =>
    res.status(status).json(error ? { ok: false, error, fields } : { ok: true });
  try {
    if (req.method !== 'POST') return send(405, 'method');

    const allowed = (process.env.ALLOWED_ORIGINS || 'https://snazzydigitals.vercel.app').split(',');
    if (!allowed.includes(req.headers.origin)) return send(403, 'spam');

    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
    if (isLimited(ip)) return send(429, 'limit');

    const body = req.body;
    if (!body || typeof body !== 'object' || JSON.stringify(body).length > 10000) {
      return send(400, 'validation', {});
    }

    const { website, turnstileToken, ...input } = body;
    if (website) return send(403, 'spam');
    if (!(await verifyTurnstile(turnstileToken, ip))) return send(403, 'spam');

    const schema = schemas[type];
    if (Object.keys(input).some((key) => !(key in schema))) return send(400, 'validation', {});
    const { fields } = validate(schema, input);
    if (Object.keys(fields).length) return send(400, 'validation', fields);

    if (process.env.MOCK_CRM === 'true') {
      console.log(`${type}: validated`);
      return send(200);
    }
    return send(503, 'unavailable'); // Bigin is connected in Stage 12
  } catch (error) {
    console.error(`${type}: ${error.name}`);
    return send(502, 'unavailable');
  }
};
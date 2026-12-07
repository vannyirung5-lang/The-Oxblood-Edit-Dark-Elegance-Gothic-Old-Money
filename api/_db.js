import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL);

export function json(res, status, body) {
  res.setHeader('Content-Type', 'application/json');
  res.status(status).send(JSON.stringify(body));
}

export function cors(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.SITE_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  return false;
}

export function validEmail(e) {
  return typeof e === 'string'
    && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)
    && e.length < 255;
}

export function token() {
  return crypto.randomUUID().replace(/-/g, '')
    + crypto.randomUUID().slice(0, 8);
}

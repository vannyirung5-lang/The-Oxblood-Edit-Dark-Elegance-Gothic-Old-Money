import { sql, json, cors } from './_db.js';

const ALLOWED = [
  'page_view',
  'quiz_started',
  'quiz_completed',
  'product_view',
  'gumroad_click',
  'waitlist_view',
  'article_view',
  'affiliate_click',
  'subscribe_pending',
  'subscribe_confirmed'
];

export default async function handler(req, res) {
  if (cors(req, res)) return;

  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  try {
    const { type, sessionId, path, meta } = req.body || {};

    if (!ALLOWED.includes(type)) {
      return json(res, 400, { error: 'Unknown event.' });
    }

    await sql`
      INSERT INTO events (type, session_id, path, referrer, meta)
      VALUES (
        ${type},
        ${sessionId || null},
        ${(path || '').slice(0, 300)},
        ${(req.headers.referer || '').slice(0, 300)},
        ${JSON.stringify(meta || {})}
      );
    `;

    return json(res, 200, { ok: true });
  } catch (err) {
    console.error('event', err);
    return json(res, 200, { ok: false });
  }
}

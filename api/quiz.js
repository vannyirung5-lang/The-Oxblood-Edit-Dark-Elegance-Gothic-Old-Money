import { sql, json, cors } from './_db.js';

const VALID = ['velvet_widow', 'library_siren', 'crimson_heiress', 'thorned_muse'];

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

  try {
    const { sessionId, archetype, scores, answers, market } = req.body || {};

    if (!sessionId || typeof sessionId !== 'string') return json(res, 400, { error: 'Missing session.' });
    if (!VALID.includes(archetype)) return json(res, 400, { error: 'Unknown archetype.' });
    if (!Array.isArray(answers) || answers.length !== 6) return json(res, 400, { error: 'Incomplete quiz.' });

    await sql`
      INSERT INTO quiz_results (session_id, archetype, scores, answers, market)
      VALUES (
        ${sessionId.slice(0, 100)},
        ${archetype},
        ${JSON.stringify(scores || {})},
        ${JSON.stringify(answers)},
        ${['US', 'UK'].includes(market) ? market : 'US'}
      );
    `;

    return json(res, 200, { ok: true, archetype });
  } catch (err) {
    console.error('quiz', err);
    return json(res, 500, { error: 'Could not save your verdict.' });
  }
}

import { sql, json, cors, validEmail, token } from './_db.js';
import { sendEmail, confirmEmail } from './_email.js';

const ARCHS = ['velvet_widow', 'library_siren', 'crimson_heiress', 'thorned_muse'];

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

  try {
    const { email, market, archetype, source, consent, sessionId } = req.body || {};

    if (!validEmail(email)) return json(res, 400, { error: 'Enter a valid email address.' });
    if (consent !== true) return json(res, 400, { error: 'Consent is required.' });

    const clean = email.trim().toLowerCase();
    const mkt = ['US', 'UK'].includes(market) ? market : 'OTHER';
    const arch = ARCHS.includes(archetype) ? archetype : null;
    const t = token();
    const consentText = 'Yes, send me The Sunday Dispatch and tell me when The Oxblood Code opens.';
    const country = req.headers['x-vercel-ip-country'] || null;

    const rows = await sql`
      INSERT INTO subscribers
        (email, market, archetype, source, consent_marketing, consent_text,
         confirm_token, ip_country, status)
      VALUES
        (${clean}, ${mkt}, ${arch}, ${source || 'site'}, TRUE, ${consentText},
         ${t}, ${country}, 'pending')
      ON CONFLICT (email) DO UPDATE SET
        archetype = COALESCE(EXCLUDED.archetype, subscribers.archetype),
        market = EXCLUDED.market,
        confirm_token = CASE WHEN subscribers.status = 'confirmed'
                             THEN subscribers.confirm_token ELSE EXCLUDED.confirm_token END
      RETURNING id, status, confirm_token;
    `;
    const sub = rows[0];

    if (sessionId) {
      await sql`UPDATE quiz_results SET subscriber_id = ${sub.id}
                WHERE session_id = ${sessionId} AND subscriber_id IS NULL;`;
    }

    if (sub.status === 'confirmed') {
      return json(res, 200, { ok: true, already: true });
    }

    await sendEmail({
      to: clean,
      subject: 'Confirm your place at the desk',
      html: confirmEmail(`${process.env.SITE_URL}/api/confirm?t=${sub.confirm_token}`)
    });

    await sql`INSERT INTO events (type, session_id, meta)
              VALUES ('subscribe_pending', ${sessionId || null},
                      ${JSON.stringify({ market: mkt, archetype: arch, source: source || 'site' })});`;

    return json(res, 200, { ok: true, already: false });
  } catch (err) {
    console.error('subscribe', err);
    return json(res, 500, { error: 'Something failed at our end. Try again in a moment.', detail: String(err.message || err) });
  }
}

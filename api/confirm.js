import { sql } from './_db.js';
import { sendEmail, welcomeEmail } from './_email.js';

export default async function handler(req, res) {
  const t = req.query?.t;
  const site = process.env.SITE_URL;

  if (!t) return res.redirect(302, `${site}/?confirmed=invalid`);

  try {
    const rows = await sql`
      UPDATE subscribers
      SET status = 'confirmed', confirmed_at = NOW()
      WHERE confirm_token = ${t} AND status = 'pending'
      RETURNING id, email, archetype;
    `;

    if (!rows.length) return res.redirect(302, `${site}/?confirmed=already`);
    const s = rows[0];

    await sql`
      INSERT INTO email_sequences (subscriber_id, sequence, step, next_send_at)
      VALUES (${s.id}, 'welcome', 1, NOW() + INTERVAL '2 days');
    `;

    await sendEmail({
      to: s.email,
      subject: s.archetype ? 'Your verdict, and one instruction' : 'You are in',
      html: welcomeEmail(s.archetype)
    });

    await sql`INSERT INTO events (type, meta)
              VALUES ('subscribe_confirmed', ${JSON.stringify({ archetype: s.archetype })});`;

    return res.redirect(302, `${site}/?confirmed=ok`);
  } catch (err) {
    console.error('confirm', err);
    return res.redirect(302, `${site}/?confirmed=error`);
  }
}

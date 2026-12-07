import { sql, json } from './_db.js';

export default async function handler(req, res) {
  if ((req.query?.key || '') !== process.env.ADMIN_KEY) {
    return json(res, 401, { error: 'No.' });
  }

  try {
    const [subs] = await sql`
      SELECT COUNT(*)::int AS total,
             COUNT(*) FILTER (WHERE status = 'confirmed')::int AS confirmed,
             COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
             COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days')::int AS week
      FROM subscribers;
    `;

    const archetypes = await sql`
      SELECT archetype, COUNT(*)::int AS n
      FROM quiz_results
      GROUP BY archetype
      ORDER BY n DESC;
    `;

    const events30d = await sql`
      SELECT type, COUNT(*)::int AS n
      FROM events
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY type
      ORDER BY n DESC;
    `;

    const products = await sql`
      SELECT slug, name, price_usd, status FROM products;
    `;

    return json(res, 200, {
      ok: true,
      subscribers: subs,
      archetypes,
      events30d,
      products
    });
  } catch (err) {
    console.error('stats', err);
    return json(res, 500, { ok: false, error: String(err.message || err) });
  }
}

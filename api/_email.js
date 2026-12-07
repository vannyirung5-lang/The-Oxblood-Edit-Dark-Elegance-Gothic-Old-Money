const ARCHETYPE_NAMES = {
  velvet_widow: 'The Velvet Widow',
  library_siren: 'The Library Siren',
  crimson_heiress: 'The Crimson Heiress',
  thorned_muse: 'The Thorned Muse'
};

export async function sendEmail({ to, subject, html }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: `The Oxblood Edit <${process.env.FROM_EMAIL}>`,
      to: [to],
      subject,
      html
    })
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
  return r.json();
}

export function shell(inner) {
  const site = process.env.SITE_URL || '';
  return `<!doctype html><html><body style="margin:0;background:#0B0A08;padding:32px 16px;font-family:Georgia,serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#EDE4D0;">
<tr><td style="background:#6E1423;padding:20px 28px;">
<span style="color:#EDE4D0;font-size:12px;letter-spacing:3px;">THE OXBLOOD EDIT</span>
</td></tr>
<tr><td style="padding:32px 28px;color:#0B0A08;font-size:16px;line-height:1.65;">${inner}</td></tr>
<tr><td style="padding:20px 28px;border-top:1px solid #C6A15B;color:#5a5347;font-size:11px;line-height:1.6;">
The Oxblood Edit · True elegance does not shout.<br>
You received this because you asked us to write to you.
<a href="${site}/?unsubscribe=1" style="color:#6E1423;">Unsubscribe</a>
</td></tr></table></td></tr></table></body></html>`;
}

export function confirmEmail(url) {
  return shell(`
<p style="margin:0 0 18px;">One click and the letters begin.</p>
<p style="margin:0 0 24px;">We ask because consent should be given, not assumed. Confirm below and you will receive The Sunday Dispatch: one letter each Sunday on dark dressing, the pieces worth the money, and the ones that are not.</p>
<p style="margin:0 0 28px;"><a href="${url}" style="background:#6E1423;color:#EDE4D0;padding:14px 28px;text-decoration:none;letter-spacing:2px;font-size:13px;">CONFIRM MY PLACE</a></p>
<p style="margin:0;font-size:13px;color:#5a5347;">If you did not request this, ignore it and nothing happens.</p>
<p style="margin:24px 0 0;">Clara Vance<br><em>Editor, The Oxblood Edit</em></p>`);
}

export function welcomeEmail(archetype) {
  const name = ARCHETYPE_NAMES[archetype] || null;
  const line = name
    ? `Your verdict is sealed: <strong>${name}</strong>. Her complete dossier is being written now, and you will be the first to read it.`
    : `You are on the list, which at this stage is a short one.`;
  return shell(`
<p style="margin:0 0 18px;">You are in.</p>
<p style="margin:0 0 18px;">${line}</p>
<p style="margin:0 0 18px;">One instruction before anything else: do not go shopping this week. Open your wardrobe, find the three pieces that already belong to her, and wear only those for seven days. Most women discover their wardrobe was never too small. It was simply never decided.</p>
<p style="margin:0 0 18px;">On Sunday I write again, as I will every Sunday.</p>
<p style="margin:0;">Clara Vance<br><em>Editor, The Oxblood Edit</em></p>`);
}

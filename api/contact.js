const { E, shell, sendMail, sender, env } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = req.body || {}, c = {};
  if (b.website) return res.json({ ok: true }); // spam trap
  for (const k of ['name', 'email', 'phone', 'query']) c[k] = String(b[k] || '').trim().slice(0, k === 'query' ? 2000 : 120);
  if (!c.name || !c.query || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) return res.status(422).json({ error: 'Please add your name, a valid email and your query.' });
  const rows = [['Name', c.name], ['Email', c.email], ['Phone', c.phone || '-'], ['Query', c.query]]
    .map(x => `<tr><td valign="top" style="padding:8px 0;font-size:13px;color:#777;width:90px">${x[0]}</td><td style="padding:8px 0;font-size:14px;white-space:pre-wrap">${E(x[1])}</td></tr>`).join('');
  const box = `<table width="100%" style="background:#f5f2eb;border-left:4px solid #d4af37;border-radius:10px;padding:6px 16px">${rows}</table>`;
  const office = env('NOTIFY_EMAIL') || 'office@getlinked.co.za';
  const sent = await sendMail(office, 'LINK', 'New website query from ' + c.name.replace(/[\r\n]/g, ' '), shell('New query', 'Sent through the website contact form.', box), c.email);
  if (!sent.includes('messageId')) { console.error(sent); return res.status(502).json({ error: 'Your message could not be sent. Please email office@getlinked.co.za.' }); }
  await sendMail(c.email, c.name, 'We received your LINK query', shell('Thank you, ' + c.name + '!', 'We have your query and our team will be in touch. Here is a copy:', box), sender().email);
  res.json({ ok: true });
};

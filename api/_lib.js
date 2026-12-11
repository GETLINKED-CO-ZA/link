const CAT = require('../catalogue.json');
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R = n => 'R' + Number(n).toLocaleString('en-ZA', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const env = k => process.env[k] || '';
const site = () => (env('SITE_URL') || 'https://getlinked.co.za').replace(/\/$/, '');

// Prices come ONLY from catalogue.json, never from the browser.
function priceMap() {
  const m = {};
  for (const p of Object.values(CAT)) for (const o of p.options) m[o.sku] = { name: p.title + ' - ' + o.label, price: o.price };
  return m;
}
async function paystack(method, path, body) {
  const r = await fetch('https://api.paystack.co' + path, { method,
    headers: { Authorization: 'Bearer ' + env('PAYSTACK_SECRET_KEY'), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined });
  return r.json();
}
async function brevo(path, body) {
  const r = await fetch('https://api.brevo.com/v3' + path, { method: 'POST',
    headers: { 'api-key': env('BREVO_API_KEY'), 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body) });
  return r.text();
}
const sender = () => ({ name: 'LINK', email: env('FROM_EMAIL') || 'office@getlinked.co.za' });
const sendMail = (to, name, subject, htmlContent, replyTo) =>
  brevo('/smtp/email', { sender: sender(), to: [{ email: to, name }], subject, htmlContent, ...(replyTo ? { replyTo: { email: replyTo } } : {}) });

// ---- Email design (matches the LINK website) ----
function shell(title, intro, inner) {
  const mail = sender().email;
  return `<!DOCTYPE html><html><body style="margin:0;background:#f5f2eb;font-family:Arial,Helvetica,sans-serif;color:#111">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2eb"><tr><td align="center" style="padding:28px 12px">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e9e5dc">
<tr><td style="background:#7b1c1c;padding:26px 30px;border-bottom:4px solid #d4af37">
<img src="${site()}/assets/link-logo.png" height="44" alt="" style="vertical-align:middle;background:#fff;border-radius:10px;padding:4px">
<span style="font-size:26px;font-weight:900;letter-spacing:3px;color:#fff;vertical-align:middle;margin-left:10px">L<span style="color:#d4af37">INK</span></span></td></tr>
<tr><td style="padding:32px 30px 10px"><h1 style="margin:0 0 10px;font-size:23px;color:#7b1c1c">${E(title)}</h1>
<p style="margin:0;font-size:14px;line-height:1.7;color:#333">${intro}</p></td></tr>
<tr><td style="padding:10px 30px 30px">${inner}</td></tr>
<tr><td style="background:#faf8f5;border-top:1px solid #e9e5dc;padding:20px 30px;text-align:center;font-size:12px;color:#777">
<strong style="color:#7b1c1c;letter-spacing:2px">LINK</strong> &middot; Advance Your World.<br>
<a href="mailto:${E(mail)}" style="color:#1b7b61">${E(mail)}</a> &middot; +27 74 571 8332<br>GET LINK (PTY) LTD &middot; Mbombela, Mpumalanga, South Africa</td></tr>
</table></td></tr></table></body></html>`;
}
function table(items, total) {
  const td = 'padding:10px 0;border-bottom:1px solid #e9e5dc;font-size:14px';
  const rows = items.map(i => `<tr><td style="${td}">${E(i.name)} &times; ${i.qty}</td><td align="right" style="${td};color:#1b7b61;font-weight:bold">${R(i.price * i.qty)}</td></tr>`).join('');
  return `<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2eb;border-left:4px solid #d4af37;border-radius:10px;padding:6px 16px;margin-top:14px">${rows}
<tr><td style="padding:12px 0;font-weight:bold">Total paid</td><td align="right" style="padding:12px 0;font-weight:bold;color:#7b1c1c;font-size:17px">${R(total)}</td></tr></table>`;
}
// Called by the Paystack webhook once a payment succeeds. Re-checks the payment with Paystack first.
async function finalize(ref) {
  const v = await paystack('GET', '/transaction/verify/' + encodeURIComponent(ref));
  if (!v.status || v.data.status !== 'success') return false;
  const { customer: c, items } = v.data.metadata, total = v.data.amount / 100, t = table(items, total);
  await sendMail(c.email, c.first + ' ' + c.last, 'Your LINK order is confirmed',
    shell('Thank you, ' + c.first + '!', 'We have received your payment and your order is confirmed. Here is your summary:',
      t + `<p style="font-size:14px;color:#333;line-height:1.7;margin:18px 0 0">Our team will contact you on <strong>${E(c.phone)}</strong> or this email address to get things started. Your payment reference is <strong>${E(ref)}</strong>.</p>`));
  const rows = [['Name', c.first + ' ' + c.last], ['Email', c.email], ['Phone / WhatsApp', c.phone], ['Business', c.business], ['Notes', c.notes], ['Reference', ref]]
    .map(x => `<tr><td style="padding:6px 0;font-size:13px;color:#777;width:130px">${x[0]}</td><td style="padding:6px 0;font-size:14px">${E(x[1])}</td></tr>`).join('');
  await sendMail(env('NOTIFY_EMAIL') || sender().email, 'LINK', `New paid order: ${c.first} ${c.last} (${R(total)})`,
    shell('New order received', 'A customer has paid through the website.', t + `<table width="100%" style="margin-top:18px">${rows}</table>`), c.email);
  return true;
}
module.exports = { E, shell, sendMail, sender, priceMap, paystack, brevo, finalize, site, env };

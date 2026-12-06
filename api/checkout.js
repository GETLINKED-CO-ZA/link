const { priceMap, paystack, brevo, site, env } = require('./_lib');
const crypto = require('crypto');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { items = [], customer: cu = {} } = req.body || {};
  for (const k of ['first', 'last', 'email', 'phone']) if (!String(cu[k] || '').trim()) return res.status(422).json({ error: 'Please complete all required fields.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cu.email)) return res.status(422).json({ error: 'Please enter a valid email address.' });
  const prices = priceMap(), clean = []; let total = 0;
  for (const i of items) {
    const p = prices[i.sku]; if (!p) return res.status(422).json({ error: 'An item in your bag is no longer available.' });
    const qty = Math.max(1, Math.min(50, parseInt(i.qty) || 1));
    clean.push({ sku: i.sku, name: p.name, price: p.price, qty }); total += p.price * qty;
  }
  if (!clean.length) return res.status(422).json({ error: 'Your bag is empty.' });
  const c = {}; for (const k of ['first', 'last', 'email', 'phone', 'business', 'notes']) c[k] = String(cu[k] || '').trim().slice(0, 500);
  // Save the lead in Brevo straight away (even if they never finish paying).
  const list = parseInt(env('BREVO_LIST_ID'));
  await brevo('/contacts', { email: c.email, updateEnabled: true, attributes: { FIRSTNAME: c.first, LASTNAME: c.last, COMPANY: c.business }, ...(list ? { listIds: [list] } : {}) }).catch(() => {});
  const ref = 'LINK-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const r = await paystack('POST', '/transaction/initialize', { email: c.email, amount: Math.round(total * 100), currency: 'ZAR', reference: ref,
    callback_url: site() + '/?checkout=done', metadata: { customer: c, items: clean } });
  if (!r.status) return res.status(502).json({ error: 'Payment could not be started. Please try again.' });
  res.json({ url: r.data.authorization_url });
};

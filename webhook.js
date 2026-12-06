const { finalize } = require('./_lib');
// Paystack calls this after every successful payment; it re-verifies the payment, then sends both emails.
module.exports = async (req, res) => {
  const e = req.body || {};
  try { if (e.event === 'charge.success' && e.data && e.data.reference) await finalize(e.data.reference); } catch (x) { console.error(x); }
  res.status(200).json({ ok: true });
};

const { paystack } = require('./_lib');
module.exports = async (req, res) => {
  const ref = String(req.query.reference || ''); if (!ref) return res.json({ paid: false });
  const v = await paystack('GET', '/transaction/verify/' + encodeURIComponent(ref));
  res.json({ paid: !!(v.status && v.data && v.data.status === 'success') });
};

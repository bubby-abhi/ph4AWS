const express = require('express');
const auth = require('../middleware/auth');
const createServiceClient = require('../../../../shared/ServiceClient');
const router = express.Router();

const coreClient   = createServiceClient('customer-core', process.env.CUSTOMER_CORE_URL);
const policyClient = createServiceClient('policy-backend', process.env.POLICY_BACKEND_URL);

// ── Profile (BFF → Customer Core) ──
router.get('/me', auth, async (req, res, next) => {
  try {
    const r = await coreClient.get(`/api/customers/${req.user.customerId}`);
    res.json({ status: 'success', data: { customer: r.data.data.customer } });
  } catch (err) { next(err); }
});

router.put('/me', auth, async (req, res, next) => {
  try {
    const r = await coreClient.put(`/api/customers/${req.user.customerId}`, req.body);
    res.json(r.data);
  } catch (err) { next(err); }
});

router.patch('/me/address', auth, async (req, res, next) => {
  try {
    const r = await coreClient.patch(`/api/customers/${req.user.customerId}/address`, req.body);
    res.json(r.data);
  } catch (err) { next(err); }
});

// ── Quotes (BFF → Policy Backend) ──
router.post('/me/quotes', auth, async (req, res, next) => {
  try {
    const r = await policyClient.post('/api/quotes', { customerId: req.user.customerId, ...req.body });
    res.status(201).json(r.data);
  } catch (err) { next(err); }
});

router.get('/me/quotes', auth, async (req, res, next) => {
  try {
    const r = await policyClient.get(`/api/quotes?customerId=${req.user.customerId}`);
    res.json(r.data);
  } catch (err) { next(err); }
});

// ── Policies (BFF → Policy Backend) ──
router.get('/me/policies', auth, async (req, res, next) => {
  try {
    const r = await policyClient.get(`/api/policies?customerId=${req.user.customerId}`);
    res.json(r.data);
  } catch (err) { next(err); }
});

module.exports = router;

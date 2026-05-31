const express = require('express');
const { Policy, Quote } = require('../models');
const { notifyRisk } = require('../services/riskNotifier');
const router = express.Router();

// ══════════ POLICIES ══════════

router.get('/policies', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.customerId) filter.customerId = req.query.customerId;
    if (req.query.status) filter.status = req.query.status;
    const policies = await Policy.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ status: 'success', data: { policies } });
  } catch (err) { next(err); }
});

router.get('/policies/:policyId', async (req, res, next) => {
  try {
    const p = await Policy.findOne({ policyId: req.params.policyId }).lean();
    if (!p) return res.status(404).json({ status:'error', message:'Not found' });
    res.json({ status:'success', data: { policy: p } });
  } catch (err) { next(err); }
});

router.post('/policies', async (req, res, next) => {
  try {
    const { customerId, policyType, coverageAmount, deductible, startDate } = req.body;
    const premium = Policy.calcPremium(policyType, coverageAmount, deductible);
    const start = new Date(startDate || Date.now());
    const end = new Date(start); end.setFullYear(end.getFullYear() + 1);

    const policy = await Policy.create({
      policyId: Policy.genId(), customerId, policyType, coverageAmount, deductible, premium, startDate: start, endDate: end,
    });

    notifyRisk('POLICY_CREATED', policy.toJSON()); // fire-and-forget

    res.status(201).json({ status: 'success', data: { policy } });
  } catch (err) { next(err); }
});

router.patch('/policies/:policyId', async (req, res, next) => {
  try {
    const p = await Policy.findOneAndUpdate({ policyId: req.params.policyId }, { status: req.body.status }, { new: true, runValidators: true });
    if (!p) return res.status(404).json({ status:'error', message:'Not found' });
    notifyRisk('POLICY_UPDATED', p.toJSON());
    res.json({ status:'success', data: { policy: p } });
  } catch (err) { next(err); }
});

// ══════════ QUOTES ══════════

router.get('/quotes', async (req, res, next) => {
  try {
    const filter = req.query.customerId ? { customerId: req.query.customerId } : {};
    const quotes = await Quote.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ status: 'success', data: { quotes } });
  } catch (err) { next(err); }
});

router.post('/quotes', async (req, res, next) => {
  try {
    const { customerId, policyType, coverageAmount, deductible, startDate } = req.body;
    const estimatedPremium = Policy.calcPremium(policyType, coverageAmount, deductible);
    const expiresAt = new Date(); expiresAt.setDate(expiresAt.getDate() + 30);

    const quote = await Quote.create({
      quoteId: Quote.genId(), customerId, policyType, coverageAmount, deductible, estimatedPremium,
      startDate: startDate ? new Date(startDate) : null, expiresAt,
    });
    res.status(201).json({ status: 'success', data: { quote } });
  } catch (err) { next(err); }
});

router.post('/quotes/:quoteId/accept', async (req, res, next) => {
  try {
    const q = await Quote.findOne({ quoteId: req.params.quoteId });
    if (!q) return res.status(404).json({ status:'error', message:'Quote not found' });
    if (q.status !== 'PENDING') return res.status(400).json({ status:'error', message:`Quote ${q.status}` });
    if (new Date() > q.expiresAt) { q.status = 'EXPIRED'; await q.save(); return res.status(400).json({ status:'error', message:'Expired' }); }

    const start = q.startDate || new Date();
    const end = new Date(start); end.setFullYear(end.getFullYear() + 1);

    const policy = await Policy.create({
      policyId: Policy.genId(), customerId: q.customerId, policyType: q.policyType,
      coverageAmount: q.coverageAmount, deductible: q.deductible, premium: q.estimatedPremium,
      startDate: start, endDate: end,
    });

    q.status = 'ACCEPTED'; await q.save();
    notifyRisk('POLICY_CREATED', policy.toJSON());

    res.status(201).json({ status:'success', data: { policy, quote: q } });
  } catch (err) { next(err); }
});

module.exports = router;

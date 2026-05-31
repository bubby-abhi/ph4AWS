require('dotenv').config();
const createApp = require('../../../shared/createApp');
const axios = require('axios');

const PORT = process.env.PORT || 4004;
const app = createApp('risk-management-server');

// In-memory event store (production: DynamoDB or S3)
const events = [];

// ── Receive policy events (replaces ActiveMQ consumer) ──
app.post('/api/events', (req, res) => {
  const { eventType, timestamp, payload } = req.body;
  const evt = { id: `evt_${Date.now()}`, eventType, timestamp, payload, receivedAt: new Date().toISOString() };
  events.push(evt);
  console.log(`📥 ${eventType} → ${payload?.policyId || 'unknown'}`);
  res.status(202).json({ status: 'accepted', eventId: evt.id });
});

// ── List events ──
app.get('/api/events', (req, res) => {
  const limit = Math.min(100, +req.query.limit || 50);
  res.json({ status:'success', data: { events: events.slice(-limit).reverse(), total: events.length }});
});

// ── Generate risk report ──
app.get('/api/reports/risk', async (req, res) => {
  const byType = {};
  events.forEach(e => {
    const t = e.payload?.policyType || 'unknown';
    if (!byType[t]) byType[t] = { count:0, totalCoverage:0, totalPremium:0 };
    byType[t].count++;
    byType[t].totalCoverage += e.payload?.coverageAmount || 0;
    byType[t].totalPremium  += e.payload?.premium || 0;
  });

  let customerCount = 0;
  try {
    const r = await axios.get(`${process.env.CUSTOMER_CORE_URL}/api/customers?limit=1`);
    customerCount = r.data.data.pagination.total;
  } catch {}

  res.json({ status:'success', data: { report: {
    reportId: `RPT-${Date.now().toString(36).toUpperCase()}`,
    generatedAt: new Date().toISOString(),
    summary: {
      totalEvents: events.length,
      policiesCreated: events.filter(e => e.eventType === 'POLICY_CREATED').length,
      policiesUpdated: events.filter(e => e.eventType === 'POLICY_UPDATED').length,
      totalCustomers: customerCount,
    },
    riskBreakdown: byType,
    recentEvents: events.slice(-10).reverse(),
  }}});
});

app.listen(PORT, () => console.log(`\n⚠️  RISK MANAGEMENT SERVER on :${PORT}\n`));
module.exports = app;

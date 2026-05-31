const createServiceClient = require('../../../../shared/ServiceClient');

const riskClient = createServiceClient('risk-management', process.env.RISK_MANAGEMENT_URL || 'http://localhost:4004', {
  timeout: 3000, breakerThreshold: 3, breakerTimeout: 60000,
});

// Fire-and-forget: log failure but never block policy operations
async function notifyRisk(eventType, payload) {
  try {
    await riskClient.post('/api/events', { eventType, timestamp: new Date().toISOString(), payload });
    console.log(`  📤 [RISK] ${eventType} → ${payload.policyId}`);
  } catch (err) {
    console.warn(`  ⚠️ [RISK] ${eventType} failed: ${err.message} (non-blocking)`);
  }
}

module.exports = { notifyRisk, riskClient };

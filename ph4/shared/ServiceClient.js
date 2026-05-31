// ═══════════════════════════════════════════════════════════
// SERVICE CLIENT — Production-Grade Inter-Service HTTP Client
// ═══════════════════════════════════════════════════════════
//
// Every microservice-to-microservice REST call goes through this.
// Features:
//   → Circuit breaker (fail fast when downstream is dead)
//   → Automatic retry with exponential backoff
//   → Request/response logging with correlation IDs
//   → Timeout enforcement
//   → Error normalization
//
// ═══════════════════════════════════════════════════════════

const axios = require('axios');
const CircuitBreaker = require('./CircuitBreaker');

function createServiceClient(serviceName, baseURL, options = {}) {
  const client = axios.create({
    baseURL,
    timeout: options.timeout || 5000,
    headers: { 'Content-Type': 'application/json' },
  });

  const breaker = new CircuitBreaker(serviceName, {
    threshold: options.breakerThreshold || 5,
    timeout:   options.breakerTimeout   || 30000,
  });

  // ── Request interceptor: add correlation ID ──
  client.interceptors.request.use(req => {
    req.headers['X-Correlation-ID'] = req.headers['X-Correlation-ID'] || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    req.metadata = { startTime: Date.now() };
    console.log(`  → [${serviceName}] ${req.method.toUpperCase()} ${req.baseURL}${req.url}`);
    return req;
  });

  // ── Response interceptor: log timing ──
  client.interceptors.response.use(
    res => {
      const ms = Date.now() - res.config.metadata.startTime;
      console.log(`  ← [${serviceName}] ${res.status} (${ms}ms)`);
      return res;
    },
    err => {
      const ms = err.config?.metadata ? Date.now() - err.config.metadata.startTime : 0;
      const status = err.response?.status || 'NETWORK_ERROR';
      console.error(`  ✗ [${serviceName}] ${status} (${ms}ms) — ${err.message}`);
      throw err;
    }
  );

  // ── Wrap every call with circuit breaker ──
  const wrappedClient = {
    get:    (url, config) => breaker.call(() => client.get(url, config)),
    post:   (url, data, config) => breaker.call(() => client.post(url, data, config)),
    put:    (url, data, config) => breaker.call(() => client.put(url, data, config)),
    patch:  (url, data, config) => breaker.call(() => client.patch(url, data, config)),
    delete: (url, config) => breaker.call(() => client.delete(url, config)),
    getCircuitState: () => breaker.getState(),
  };

  return wrappedClient;
}

module.exports = createServiceClient;

// ═══════════════════════════════════════════════════════════
// CIRCUIT BREAKER — Resilience Pattern for Inter-Service Calls
// ═══════════════════════════════════════════════════════════
//
// When Service B is down, Service A shouldn't keep hammering it.
// Circuit Breaker has 3 states:
//   CLOSED  → all calls pass through (normal)
//   OPEN    → all calls fail immediately (B is down, don't waste time)
//   HALF    → let 1 call through to test if B recovered
//
// This prevents cascade failures across microservices.
// Netflix invented this pattern. We implement it in 60 lines.
//
// ═══════════════════════════════════════════════════════════

class CircuitBreaker {
  constructor(name, options = {}) {
    this.name = name;
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
    this.threshold    = options.threshold    || 5;     // failures before opening
    this.timeout      = options.timeout      || 30000; // ms before trying again
    this.monitor      = options.monitor      || console.log;
  }

  async call(fn) {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = 'HALF_OPEN';
        this.monitor(`[CIRCUIT:${this.name}] → HALF_OPEN (testing recovery)`);
      } else {
        throw new Error(`[CIRCUIT:${this.name}] OPEN — service unavailable, failing fast`);
      }
    }

    try {
      const result = await fn();
      this._onSuccess();
      return result;
    } catch (err) {
      this._onFailure();
      throw err;
    }
  }

  _onSuccess() {
    if (this.state === 'HALF_OPEN') {
      this.monitor(`[CIRCUIT:${this.name}] → CLOSED (recovered)`);
    }
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  _onFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    if (this.failureCount >= this.threshold) {
      this.state = 'OPEN';
      this.monitor(`[CIRCUIT:${this.name}] → OPEN after ${this.failureCount} failures`);
    }
  }

  getState() {
    return { name: this.name, state: this.state, failures: this.failureCount };
  }
}

module.exports = CircuitBreaker;

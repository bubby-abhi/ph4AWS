// ═══════════════════════════════════════════════════════════
// APP FACTORY — Standardized Express Setup for All Services
// ═══════════════════════════════════════════════════════════
//
// Every microservice uses this same base setup.
// DRY principle: configure once, use everywhere.
// Includes: helmet, cors, morgan, compression, health check.
//
// ═══════════════════════════════════════════════════════════

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

function createApp(serviceName, options = {}) {
  const app = express();

  // ── Security ──
  app.use(helmet());
  app.use(cors({ origin: options.corsOrigin || '*' }));

  // ── Performance ──
  app.use(compression());

  // ── Logging ──
  app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));

  // ── Body parsing ──
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // ── Correlation ID middleware ──
  app.use((req, res, next) => {
    req.correlationId = req.headers['x-correlation-id'] || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    res.setHeader('X-Correlation-ID', req.correlationId);
    next();
  });

  // ── Health check (every service gets this for free) ──
  app.get('/health', (req, res) => {
    res.json({
      status: 'healthy',
      service: serviceName,
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB',
      },
      env: process.env.NODE_ENV || 'development',
    });
  });

  // ── Root info ──
  app.get('/', (req, res) => {
    res.json({
      service: serviceName,
      version: process.env.npm_package_version || '1.0.0',
      health: '/health',
      docs: '/api-docs',
    });
  });

  return app;
}

module.exports = createApp;

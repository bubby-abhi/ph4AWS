require('dotenv').config();
const createApp = require('../../../shared/createApp');
const connectDB = require('../../../shared/database');
const { errorHandler } = require('../../../shared/errorHandler');
const setupGracefulShutdown = require('../../../shared/gracefulShutdown');
const customerRoutes = require('./routes/customerRoutes');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const PORT = process.env.PORT || 4000;
const app = createApp('customer-core');

// ── Swagger ──
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Customer Core API', version: '1.0.0', description: 'Source of truth for customer data' },
    servers: [{ url: `http://localhost:${PORT}` }],
  },
  apis: ['./src/routes/*.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ── Routes ──
app.use('/api/customers', customerRoutes);

// ── Error handler (must be last) ──
app.use(errorHandler);

// ── Start ──
(async () => {
  await connectDB('customer-core');
  const server = app.listen(PORT, () => {
    console.log(`\n🏛️  CUSTOMER CORE running on :${PORT}`);
    console.log(`   Swagger: http://localhost:${PORT}/api-docs\n`);
  });
  setupGracefulShutdown(server, 'customer-core');
})();

module.exports = app;

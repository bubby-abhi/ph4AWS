require('dotenv').config();
const createApp = require('../../../shared/createApp');
const connectDB = require('../../../shared/database');
const { errorHandler } = require('../../../shared/errorHandler');
const setupGracefulShutdown = require('../../../shared/gracefulShutdown');
const rateLimit = require('express-rate-limit');

const PORT = process.env.PORT || 4001;
const app = createApp('self-service-backend');

// Rate limit auth endpoints
app.use('/api/auth', rateLimit({ windowMs: 15*60*1000, max: 20, message: { status:'error', message:'Too many attempts' } }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use(errorHandler);

(async () => {
  await connectDB('self-service-backend');
  const server = app.listen(PORT, () => console.log(`\n🛡️  SELF-SERVICE BACKEND on :${PORT}\n`));
  setupGracefulShutdown(server, 'self-service-backend');
})();

module.exports = app;

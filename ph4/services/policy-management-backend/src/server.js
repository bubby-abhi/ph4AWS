require('dotenv').config();
const createApp = require('../../../shared/createApp');
const connectDB = require('../../../shared/database');
const { errorHandler } = require('../../../shared/errorHandler');
const setupGracefulShutdown = require('../../../shared/gracefulShutdown');

const PORT = process.env.PORT || 4003;
const app = createApp('policy-management-backend');

app.use('/api', require('./routes'));
app.use(errorHandler);

(async () => {
  await connectDB('policy-management-backend');
  const server = app.listen(PORT, () => console.log(`\n📄 POLICY BACKEND on :${PORT}\n`));
  setupGracefulShutdown(server, 'policy-management-backend');
})();

module.exports = app;

require('dotenv').config();
const http = require('http');
const { Server: SocketServer } = require('socket.io');
const createApp = require('../../../shared/createApp');
const connectDB = require('../../../shared/database');
const createServiceClient = require('../../../shared/ServiceClient');
const { errorHandler } = require('../../../shared/errorHandler');
const setupGracefulShutdown = require('../../../shared/gracefulShutdown');
const ChatMessage = require('./models/ChatMessage');

const PORT = process.env.PORT || 4002;
const app = createApp('customer-management-backend');
const server = http.createServer(app);

const coreClient   = createServiceClient('customer-core', process.env.CUSTOMER_CORE_URL);
const policyClient = createServiceClient('policy-backend', process.env.POLICY_BACKEND_URL);

// ══════════ SOCKET.IO (CHAT) ══════════
const io = new SocketServer(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log(`🔌 Socket: ${socket.id}`);

  socket.on('join-conversation', (id) => { socket.join(id); });

  socket.on('send-message', async (data) => {
    try {
      const msg = await ChatMessage.create(data);
      io.to(data.conversationId).emit('new-message', msg.toJSON());
    } catch (err) { socket.emit('error', { message: err.message }); }
  });

  socket.on('disconnect', () => console.log(`🔌 Disconnected: ${socket.id}`));
});

// ══════════ REST ROUTES ══════════

// Agent searches all customers
app.get('/api/customers', async (req, res, next) => {
  try { res.json((await coreClient.get('/api/customers', { params: req.query })).data); }
  catch (err) { next(err); }
});

// AGGREGATED VIEW: customer + policies in ONE response (BFF value)
app.get('/api/customers/:customerId', async (req, res, next) => {
  try {
    const [custRes, polRes] = await Promise.all([
      coreClient.get(`/api/customers/${req.params.customerId}`),
      policyClient.get(`/api/policies?customerId=${req.params.customerId}`).catch(() => ({ data:{ data:{ policies:[] }}})),
    ]);
    res.json({ status:'success', data: { customer: custRes.data.data.customer, policies: polRes.data.data.policies }});
  } catch (err) { next(err); }
});

app.put('/api/customers/:customerId', async (req, res, next) => {
  try { res.json((await coreClient.put(`/api/customers/${req.params.customerId}`, req.body)).data); }
  catch (err) { next(err); }
});

// Chat history
app.get('/api/chats/:conversationId', async (req, res, next) => {
  try {
    const msgs = await ChatMessage.find({ conversationId: req.params.conversationId }).sort({ createdAt: 1 }).limit(200).lean();
    res.json({ status:'success', data: { messages: msgs } });
  } catch (err) { next(err); }
});

app.get('/api/chats', async (req, res, next) => {
  try {
    const convos = await ChatMessage.aggregate([
      { $sort: { createdAt: -1 } },
      { $group: { _id:'$conversationId', customerId:{$first:'$customerId'}, lastMessage:{$first:'$message'}, lastSender:{$first:'$sender'}, lastAt:{$first:'$createdAt'}, count:{$sum:1} }},
      { $sort: { lastAt: -1 } }, { $limit: 50 },
    ]);
    res.json({ status:'success', data: { conversations: convos } });
  } catch (err) { next(err); }
});

// Circuit breaker status (observability)
app.get('/api/circuits', (req, res) => {
  res.json({ circuits: [coreClient.getCircuitState(), policyClient.getCircuitState()] });
});

app.use(errorHandler);

(async () => {
  await connectDB('customer-management-backend');
  server.listen(PORT, () => console.log(`\n🎧 CUSTOMER MGMT BACKEND on :${PORT} (Socket.io enabled)\n`));
  setupGracefulShutdown(server, 'customer-management-backend');
})();

module.exports = { app, server, io };

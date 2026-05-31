// ═══════════════════════════════════════════════════════════
// GRACEFUL SHUTDOWN — Production Mandatory
// ═══════════════════════════════════════════════════════════
// When AWS EB or EC2 sends SIGTERM, you MUST:
//   1. Stop accepting new requests
//   2. Finish in-flight requests
//   3. Close database connections
//   4. Exit cleanly
// Without this, deployments cause dropped requests.
// ═══════════════════════════════════════════════════════════

const mongoose = require('mongoose');

function setupGracefulShutdown(server, serviceName) {
  const shutdown = async (signal) => {
    console.log(`\n⏹️  [${serviceName}] ${signal} received. Graceful shutdown...`);

    // 1. Stop accepting new connections
    server.close(async () => {
      console.log(`  ✓ HTTP server closed`);

      // 2. Close MongoDB connection
      try {
        await mongoose.connection.close();
        console.log(`  ✓ MongoDB connection closed`);
      } catch (err) {
        console.error(`  ✗ MongoDB close error: ${err.message}`);
      }

      // 3. Exit
      console.log(`  ✓ [${serviceName}] shutdown complete`);
      process.exit(0);
    });

    // Force exit after 10s if graceful shutdown hangs
    setTimeout(() => {
      console.error(`  ✗ [${serviceName}] forced exit after timeout`);
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));

  // Catch unhandled errors in production
  process.on('unhandledRejection', (err) => {
    console.error(`[${serviceName}] Unhandled Rejection:`, err.message);
    if (process.env.NODE_ENV === 'production') shutdown('UNHANDLED_REJECTION');
  });
}

module.exports = setupGracefulShutdown;

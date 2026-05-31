const mongoose = require('mongoose');

async function connectDB(serviceName) {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error(`[${serviceName}] MONGODB_URI not set`);

  const maxRetries = 5;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await mongoose.connect(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 });
      console.log(`✅ [${serviceName}] MongoDB connected: ${mongoose.connection.host}`);
      
      mongoose.connection.on('error', err => console.error(`[${serviceName}] MongoDB error:`, err.message));
      mongoose.connection.on('disconnected', () => console.warn(`[${serviceName}] MongoDB disconnected`));
      return;
    } catch (err) {
      console.error(`[${serviceName}] MongoDB attempt ${attempt}/${maxRetries} failed: ${err.message}`);
      if (attempt === maxRetries) throw err;
      await new Promise(r => setTimeout(r, attempt * 2000));
    }
  }
}

module.exports = connectDB;

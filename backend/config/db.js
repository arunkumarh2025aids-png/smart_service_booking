const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connect to MongoDB Atlas using MONGODB_URI from environment variables.
 */
const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error(
      'MONGODB_URI is not configured in backend/.env. Please configure MongoDB Atlas first.'
    );
  }

  const conn = await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `[Database] MongoDB connected: host=${conn.connection.host}, db=${conn.connection.name}`
  );
  return conn;
};

/**
 * Disconnect cleanly from MongoDB (used by scripts and graceful shutdown).
 */
const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[Database] MongoDB disconnected.');
  }
};

module.exports = {
  connectDB,
  disconnectDB,
};


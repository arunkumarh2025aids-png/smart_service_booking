const mongoose = require('mongoose');
const env = require('../config/env');

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Return API service health, database connection state, and environment readiness metadata.
 */
const getHealthStatus = (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    message: 'Smart Service Booking API is running',
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      databaseConfigured: Boolean(env.mongoUri),
      databaseStatus: READY_STATES[readyState] || 'unknown',
      aiConfigured: Boolean(env.openAiApiKey),
      timestamp: new Date().toISOString(),
    },
  });
};

module.exports = {
  getHealthStatus,
};

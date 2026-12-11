const app = require('./app');
const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');

const startServer = async () => {
  try {
    if (env.mongoUri) {
      await connectDB();
    } else if (env.nodeEnv === 'production') {
      throw new Error('MONGODB_URI is required in production mode.');
    } else {
      console.warn(
        '[Database] MONGODB_URI is not set yet. Running API without database connection.'
      );
    }

    const server = app.listen(env.port, () => {
      console.log(
        `[Server] Smart Service Booking API running in ${env.nodeEnv} mode on http://localhost:${env.port}`
      );
    });

    server.on('error', (error) => {
      console.error(`[Server] Failed to start: ${error.message}`);
      process.exit(1);
    });

    const shutdown = async () => {
      console.log('[Server] Shutting down gracefully...');
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error(`[Startup Error] ${error.message}`);
    process.exit(1);
  }
};

startServer();

const path = require('node:path');
const { createRequire } = require('node:module');

const mongoUri =
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27018/smart_service_booking_e2e';
const expectedDatabase = 'smart_service_booking_e2e';

module.exports = async () => {
  const database = new URL(mongoUri).pathname.replace(/^\/+/, '').split('/')[0];
  if (database !== expectedDatabase) {
    throw new Error(
      `Refusing to clean up a database other than "${expectedDatabase}".`
    );
  }

  const workspaceRoot = path.resolve(__dirname, '..', '..');
  const backendRequire = createRequire(
    path.join(workspaceRoot, 'backend', 'package.json')
  );
  const mongoose = backendRequire('mongoose');

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
    await mongoose.connection.dropDatabase();
  } finally {
    await mongoose.disconnect();
  }
};

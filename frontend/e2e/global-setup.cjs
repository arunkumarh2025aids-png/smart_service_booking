const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { createRequire } = require('node:module');

const mongoUri =
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27018/smart_service_booking_e2e';
const expectedDatabase = 'smart_service_booking_e2e';

function assertTestDatabase(uri) {
  const database = new URL(uri).pathname.replace(/^\/+/, '').split('/')[0];
  if (database !== expectedDatabase) {
    throw new Error(
      `Frontend E2E tests require the isolated "${expectedDatabase}" database.`
    );
  }
}

module.exports = async () => {
  assertTestDatabase(mongoUri);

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

  const seed = spawnSync(
    process.execPath,
    [path.join(workspaceRoot, 'backend', 'scripts', 'seed.js')],
    {
      cwd: workspaceRoot,
      env: {
        ...process.env,
        MONGODB_URI: mongoUri,
        SEED_ADMIN_EMAIL: '',
        SEED_ADMIN_PASSWORD: '',
      },
      stdio: 'inherit',
    }
  );

  if (seed.error) {
    throw seed.error;
  }
  if (seed.status !== 0) {
    throw new Error(`Test database seeding failed with exit code ${seed.status}.`);
  }
};

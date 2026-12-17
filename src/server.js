require('dotenv').config({ quiet: true });

const app = require('./app');
const config = require('./config');
const connectDB = require('./config/db');

// Fail fast if the secret used to sign tokens is missing.
if (!config.jwtSecret) {
  console.error('FATAL: JWT_SECRET is not set. Define it in your .env file.');
  process.exit(1);
}

async function start() {
  try {
    await connectDB();

    const server = app.listen(config.port, () => {
      console.log(`Shop app backend running on http://localhost:${config.port}`);
      console.log(`   Environment: ${config.env}`);
    });

    const shutdown = (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      server.close(() => process.exit(0));
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();

'use strict';

const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { connectDatabase } = require('./database/connection');

let server;

async function start() {
  try {
    await connectDatabase();
    server = app.listen(config.port, () => {
      logger.info(`Metro Hardware API listening on port ${config.port} [${config.env}]`);
    });
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}

// Graceful shutdown so in-flight requests can finish.
function shutdown(signal) {
  logger.warn(`${signal} received, shutting down`);
  if (server) {
    server.close(() => process.exit(0));
  } else {
    process.exit(0);
  }
}

['SIGINT', 'SIGTERM'].forEach((sig) => process.on(sig, () => shutdown(sig)));

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled rejection: ${reason}`);
});

start();

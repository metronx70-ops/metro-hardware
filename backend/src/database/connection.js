'use strict';

const mongoose = require('mongoose');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Establish the MongoDB connection. Called once at server startup.
 * Mongoose buffers queries until connected, so this can run in parallel
 * with route registration, but we await it in server.js before listening.
 */
async function connectDatabase() {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    logger.info('MongoDB connected');
  });
  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error: ${err.message}`);
  });
  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  await mongoose.connect(config.mongoUri);
  return mongoose.connection;
}

module.exports = { connectDatabase };

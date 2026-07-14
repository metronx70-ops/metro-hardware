'use strict';

const winston = require('winston');

const isProd = (process.env.NODE_ENV || 'development') === 'production';

/**
 * Application logger. In development we print colorized, human-readable lines;
 * in production we emit JSON so logs can be shipped to a collector.
 */
const logger = winston.createLogger({
  level: isProd ? 'info' : 'debug',
  format: isProd
    ? winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      )
    : winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: 'HH:mm:ss' }),
        winston.format.printf(
          ({ level, message, timestamp }) =>
            `${timestamp} ${level}: ${message}`
        )
      ),
  transports: [new winston.transports.Console()],
});

module.exports = logger;

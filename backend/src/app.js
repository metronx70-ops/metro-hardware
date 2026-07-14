'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const config = require('./config');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/error');
const logger = require('./utils/logger');

const app = express();

// Security headers. crossOriginResourcePolicy relaxed so the SPA on a
// different port can load uploaded images.
app.use(
  helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })
);

app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging routed through winston.
app.use(
  morgan(config.isProd ? 'combined' : 'dev', {
    stream: { write: (msg) => logger.http?.(msg.trim()) || logger.info(msg.trim()) },
  })
);

// Basic abuse protection on auth to slow credential stuffing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api/auth/login', authLimiter);

// Product images are hosted on Cloudinary, so no static file serving is needed.
// Health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Metro Hardware Backend is running 🚀',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', routes);

// 404 + centralized error handling (must be last).
app.use(notFound);
app.use(errorHandler);

module.exports = app;

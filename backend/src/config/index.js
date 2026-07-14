'use strict';

/**
 * Centralized, validated environment configuration.
 * All environment access in the app should go through this module so that
 * we fail fast on missing critical values and keep defaults in one place.
 */

require('dotenv').config();

const required = ['MONGO_URI', 'JWT_SECRET'];

const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  // eslint-disable-next-line no-console
  console.error(
    `[config] Missing required environment variables: ${missing.join(', ')}`
  );
  process.exit(1);
}

const config = {
  env: process.env.NODE_ENV || 'development',
  isProd: (process.env.NODE_ENV || 'development') === 'production',
  port: parseInt(process.env.PORT, 10) || 5000,

  mongoUri: process.env.MONGO_URI,

  jwt: {
    secret: process.env.JWT_SECRET,
    // Spec: no forced expiration for normal usage. We still set a very long
    // expiry as a safety net; true invalidation is done via saltKey rotation.
    expiresIn: process.env.JWT_EXPIRES_IN || '365d',
  },

  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  upload: {
    maxSizeBytes:
      (parseInt(process.env.MAX_UPLOAD_SIZE_MB, 10) || 2) * 1024 * 1024,
    maxImagesPerProduct: 2,
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    folder: process.env.CLOUDINARY_FOLDER || 'metro-hardware/products',
  },

  // SMTP is optional. When unset, approval emails are logged (not sent) so the
  // approval action still succeeds in local/dev environments.
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || 'Metro Hardware <no-reply@metrohardware.in>',
  },

  seedAdmin: {
    name: process.env.SEED_ADMIN_NAME || 'Metro Admin',
    mobile: process.env.SEED_ADMIN_MOBILE || '9999999999',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
  },
};

module.exports = config;

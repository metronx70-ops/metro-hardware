'use strict';

const { v2: cloudinary } = require('cloudinary');
const config = require('./index');
const logger = require('../utils/logger');

const { cloudName, apiKey, apiSecret } = config.cloudinary;

// Configure the SDK once at load time. If credentials are absent we log a
// warning rather than crashing so the rest of the app still runs; uploads
// then fail with a clear, handled error (see cloudinary.service.js).
if (cloudName && apiKey && apiSecret) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
} else {
  logger.warn(
    'Cloudinary credentials are not fully configured; product image uploads will be rejected until they are set.'
  );
}

module.exports = cloudinary;

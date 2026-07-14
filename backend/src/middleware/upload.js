'use strict';

const multer = require('multer');
const config = require('../config');
const ApiError = require('../utils/ApiError');

// Images are held in memory (as buffers) and streamed straight to Cloudinary,
// so nothing is ever written to the local disk.
const storage = multer.memoryStorage();

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

function fileFilter(req, file, cb) {
  if (ALLOWED.includes(file.mimetype)) return cb(null, true);
  return cb(ApiError.badRequest('Only JPG, PNG and WEBP images are allowed'));
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.upload.maxSizeBytes },
});

// Product images: at most 2 per spec.
const uploadProductImages = upload.array('images', config.upload.maxImagesPerProduct);

module.exports = { uploadProductImages };

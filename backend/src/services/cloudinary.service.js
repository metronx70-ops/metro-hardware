'use strict';

const cloudinary = require('../config/cloudinary');
const config = require('../config');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

function isConfigured() {
  const { cloudName, apiKey, apiSecret } = config.cloudinary;
  return !!(cloudName && apiKey && apiSecret);
}

/**
 * Upload a single in-memory buffer to Cloudinary via an upload stream.
 * Resolves with the Cloudinary result (which includes secure_url + public_id).
 */
function uploadBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: config.cloudinary.folder, resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
}

/**
 * Upload an array of Multer memory files. Returns the list of secure URLs,
 * which is what we persist on the product (Product.images is [String]).
 */
async function uploadImages(files = []) {
  if (!files.length) return [];
  if (!isConfigured()) {
    throw ApiError.badRequest('Image upload is not configured on the server');
  }
  const results = await Promise.all(files.map((f) => uploadBuffer(f.buffer)));
  return results.map((r) => r.secure_url);
}

/**
 * Derive a Cloudinary public_id from a stored secure_url so we can delete it.
 * Example:
 *   https://res.cloudinary.com/demo/image/upload/v1699/metro-hardware/products/abc.png
 *   -> metro-hardware/products/abc
 */
function publicIdFromUrl(url) {
  if (typeof url !== 'string') return null;
  const afterUpload = url.split('/upload/')[1];
  if (!afterUpload) return null;
  return afterUpload
    .replace(/^v\d+\//, '') // strip version segment
    .replace(/\.[^/.]+$/, ''); // strip file extension
}

/**
 * Best-effort deletion of images by their stored URLs. Failures are logged but
 * never break the request (a stale remote asset is not worth a 500).
 */
async function deleteImages(urls = []) {
  if (!urls.length || !isConfigured()) return;
  await Promise.all(
    urls.map(async (url) => {
      const publicId = publicIdFromUrl(url);
      if (!publicId) return;
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        logger.warn(`Failed to delete Cloudinary image ${publicId}: ${err.message}`);
      }
    })
  );
}

module.exports = { uploadImages, deleteImages, publicIdFromUrl, isConfigured };

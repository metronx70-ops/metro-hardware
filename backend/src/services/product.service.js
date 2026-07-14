'use strict';

const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const config = require('../config');
const { parsePagination } = require('../utils/pagination');
const cloudinaryService = require('./cloudinary.service');

// Remove images from Cloudinary by their stored URLs. Best-effort.
function removeImages(imageUrls = []) {
  return cloudinaryService.deleteImages(imageUrls);
}

/**
 * List products with search + category filter + pagination.
 * `onlyActive` restricts to active products (used by the buyer catalog).
 */
async function listProducts(query, { onlyActive = false } = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  if (onlyActive) filter.active = true;
  else if (typeof query.active === 'boolean') filter.active = query.active;

  if (query.category) filter.category = query.category;

  if (query.search) {
    // Regex search on title keeps partial matching predictable for admins/buyers.
    filter.title = { $regex: query.search, $options: 'i' };
  }

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return { items, page, limit, total };
}

async function getProduct(id) {
  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

async function createProduct(data, imagePaths = []) {
  if (imagePaths.length > config.upload.maxImagesPerProduct) {
    throw ApiError.badRequest('A product can have at most 2 images');
  }
  const product = await Product.create({ ...data, images: imagePaths });
  return product;
}

async function updateProduct(id, data, newImageUrls = []) {
  const product = await Product.findById(id);
  if (!product) throw ApiError.notFound('Product not found');

  // Reconcile images: keep whatever the admin chose to retain, drop the rest,
  // then append any newly uploaded images.
  const keep = Array.isArray(data.keepImages) ? data.keepImages : product.images;
  const toRemove = product.images.filter((img) => !keep.includes(img));
  const finalImages = [...keep, ...newImageUrls];

  if (finalImages.length > config.upload.maxImagesPerProduct) {
    // Clean up the just-uploaded images before rejecting.
    await removeImages(newImageUrls);
    throw ApiError.badRequest('A product can have at most 2 images');
  }

  delete data.keepImages;
  Object.assign(product, data, { images: finalImages });
  await product.save();

  await removeImages(toRemove);
  return product;
}

async function deleteProduct(id) {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw ApiError.notFound('Product not found');
  await removeImages(product.images);
  return product;
}

async function setActive(id, active) {
  const product = await Product.findByIdAndUpdate(
    id,
    { active },
    { new: true }
  );
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  setActive,
  removeImages,
};

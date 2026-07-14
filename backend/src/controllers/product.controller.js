'use strict';

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPageMeta } = require('../utils/response');
const ApiError = require('../utils/ApiError');
const productService = require('../services/product.service');
const cloudinaryService = require('../services/cloudinary.service');

/**
 * When products arrive as multipart/form-data, array/object fields come in as
 * JSON strings. Parse them defensively so validation sees real structures.
 */
function coerceProductBody(body) {
  const parsed = { ...body };
  ['variants', 'keepImages'].forEach((key) => {
    if (typeof parsed[key] === 'string') {
      try {
        parsed[key] = JSON.parse(parsed[key]);
      } catch (_) {
        throw ApiError.badRequest(`Invalid ${key} format`);
      }
    }
  });
  ['active', 'inStock'].forEach((key) => {
    if (typeof parsed[key] === 'string') parsed[key] = parsed[key] === 'true';
  });
  if (typeof parsed.basePrice === 'string') {
    parsed.basePrice = parsed.basePrice === '' ? null : Number(parsed.basePrice);
  }
  return parsed;
}

// Upload any attached files to Cloudinary and return their secure URLs.
function uploadedImages(req) {
  return cloudinaryService.uploadImages(req.files || []);
}

// Buyer-facing catalog: active products only.
const listCatalog = asyncHandler(async (req, res) => {
  const { items, page, limit, total } = await productService.listProducts(
    req.query,
    { onlyActive: true }
  );
  sendSuccess(res, { data: items, meta: buildPageMeta({ page, limit, total }) });
});

// Admin list: all products.
const list = asyncHandler(async (req, res) => {
  const { items, page, limit, total } = await productService.listProducts(
    req.query
  );
  sendSuccess(res, { data: items, meta: buildPageMeta({ page, limit, total }) });
});

const getOne = asyncHandler(async (req, res) => {
  const product = await productService.getProduct(req.params.id);
  sendSuccess(res, { data: product });
});

const create = asyncHandler(async (req, res) => {
  const images = await uploadedImages(req);
  const product = await productService.createProduct(req.body, images);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Product created',
    data: product,
  });
});

const update = asyncHandler(async (req, res) => {
  const images = await uploadedImages(req);
  const product = await productService.updateProduct(
    req.params.id,
    req.body,
    images
  );
  sendSuccess(res, { message: 'Product updated', data: product });
});

const remove = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  sendSuccess(res, { message: 'Product deleted' });
});

const setActive = asyncHandler(async (req, res) => {
  const active = req.body.active !== false;
  const product = await productService.setActive(req.params.id, active);
  sendSuccess(res, {
    message: active ? 'Product enabled' : 'Product disabled',
    data: product,
  });
});

module.exports = {
  coerceProductBody,
  listCatalog,
  list,
  getOne,
  create,
  update,
  remove,
  setActive,
};

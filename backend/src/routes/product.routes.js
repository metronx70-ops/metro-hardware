'use strict';

const express = require('express');
const productController = require('../controllers/product.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { uploadProductImages } = require('../middleware/upload');
const productValidation = require('../validations/product.validation');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All product routes require authentication.
router.use(authenticate);

/**
 * Middleware that runs after Multer to parse JSON-encoded multipart fields
 * before Joi validation sees the body.
 */
function coerce(req, res, next) {
  try {
    req.body = productController.coerceProductBody(req.body);
    next();
  } catch (err) {
    next(err);
  }
}

// Buyer catalog (active products only).
router.get('/catalog', validate(productValidation.list), productController.listCatalog);

// Admin product management.
router.get(
  '/',
  authorize(ROLES.ADMIN),
  validate(productValidation.list),
  productController.list
);

router.get(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.BUYER),
  validate(productValidation.idParam),
  productController.getOne
);

router.post(
  '/',
  authorize(ROLES.ADMIN),
  uploadProductImages,
  coerce,
  validate(productValidation.create),
  productController.create
);

router.put(
  '/:id',
  authorize(ROLES.ADMIN),
  uploadProductImages,
  coerce,
  validate(productValidation.update),
  productController.update
);

router.patch(
  '/:id/active',
  authorize(ROLES.ADMIN),
  validate(productValidation.idParam),
  productController.setActive
);

router.delete(
  '/:id',
  authorize(ROLES.ADMIN),
  validate(productValidation.idParam),
  productController.remove
);

module.exports = router;

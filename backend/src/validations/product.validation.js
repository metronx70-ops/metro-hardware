'use strict';

const Joi = require('joi');
const { objectId } = require('./common');
const { CATEGORIES } = require('../config/constants');

const variant = Joi.object({
  name: Joi.string().trim().min(1).max(80).required(),
  price: Joi.number().min(0).required(),
  inStock: Joi.boolean().default(true),
});

/**
 * Products come in via multipart/form-data (for image upload), so complex
 * fields like `variants` may arrive as a JSON string. We accept either an
 * array or a JSON-encoded array and normalize in the controller; here we
 * validate the already-parsed structure.
 */
const create = {
  body: Joi.object({
    category: Joi.string()
      .valid(...CATEGORIES)
      .required(),
    title: Joi.string().trim().min(2).max(120).required(),
    description: Joi.string().allow('').max(2000).default(''),
    variants: Joi.array().items(variant).default([]),
    basePrice: Joi.number().min(0).allow(null),
    inStock: Joi.boolean().default(true),
    active: Joi.boolean().default(true),
  })
    // Must have either variants or a base price.
    .custom((value, helpers) => {
      const hasVariants = Array.isArray(value.variants) && value.variants.length > 0;
      if (!hasVariants && (value.basePrice === null || value.basePrice === undefined)) {
        return helpers.error('any.custom', {
          message: 'Provide a base price or at least one variant',
        });
      }
      return value;
    })
    .messages({ 'any.custom': 'Provide a base price or at least one variant' }),
};

const update = {
  params: Joi.object({ id: objectId.required() }),
  body: Joi.object({
    category: Joi.string().valid(...CATEGORIES),
    title: Joi.string().trim().min(2).max(120),
    description: Joi.string().allow('').max(2000),
    variants: Joi.array().items(variant),
    basePrice: Joi.number().min(0).allow(null),
    inStock: Joi.boolean(),
    active: Joi.boolean(),
    // Existing image paths to keep when editing (others get removed).
    keepImages: Joi.array().items(Joi.string()),
  }).min(1),
};

const idParam = {
  params: Joi.object({ id: objectId.required() }),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    search: Joi.string().trim().allow(''),
    category: Joi.string().valid(...CATEGORIES),
    active: Joi.boolean(),
  }),
};

module.exports = { create, update, idParam, list };

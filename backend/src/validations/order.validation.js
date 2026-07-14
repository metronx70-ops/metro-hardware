'use strict';

const Joi = require('joi');
const { objectId } = require('./common');
const { ORDER_STATUS_LIST } = require('../config/constants');

const create = {
  body: Joi.object({
    items: Joi.array()
      .min(1)
      .items(
        Joi.object({
          product: objectId.required(),
          // Null when the product has no variants.
          variantId: objectId.allow(null),
          quantity: Joi.number().integer().min(1).max(100000).required(),
        })
      )
      .required(),
    // Index into the buyer's saved addresses array.
    addressId: objectId.required(),
  }),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    status: Joi.string().valid(...ORDER_STATUS_LIST),
    search: Joi.string().trim().allow(''),
  }),
};

const updateStatus = {
  params: Joi.object({ id: objectId.required() }),
  body: Joi.object({
    status: Joi.string()
      .valid(...ORDER_STATUS_LIST)
      .required(),
  }),
};

const idParam = {
  params: Joi.object({ id: objectId.required() }),
};

module.exports = { create, list, updateStatus, idParam };

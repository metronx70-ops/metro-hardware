'use strict';

const Joi = require('joi');
const { objectId } = require('./common');

// Address CRUD used by buyers on their own profile.
const address = {
  body: Joi.object({
    title: Joi.string().trim().min(1).max(60).required(),
    address: Joi.string().trim().min(3).max(500).required(),
  }),
};

const addressWithParam = {
  params: Joi.object({ addressId: objectId.required() }),
  body: Joi.object({
    title: Joi.string().trim().min(1).max(60).required(),
    address: Joi.string().trim().min(3).max(500).required(),
  }),
};

const addressIdParam = {
  params: Joi.object({ addressId: objectId.required() }),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    search: Joi.string().trim().allow(''),
  }),
};

const idParam = {
  params: Joi.object({ id: objectId.required() }),
};

module.exports = { address, addressWithParam, addressIdParam, list, idParam };

'use strict';

const Joi = require('joi');
const { objectId } = require('./common');
const { USER_STATUS_LIST } = require('../config/constants');
const { ROLES } = require('../config/constants');

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    search: Joi.string().trim().allow(''),
    status: Joi.string().valid(...USER_STATUS_LIST),
    role: Joi.string().valid(...Object.values(ROLES)),
  }),
};

const idParam = {
  params: Joi.object({ id: objectId.required() }),
};

module.exports = { list, idParam };

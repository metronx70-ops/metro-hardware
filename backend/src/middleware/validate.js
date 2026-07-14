'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Validation middleware factory backed by Joi.
 * Accepts a schema map like { body, params, query } and validates each present
 * segment, replacing req[segment] with the coerced/stripped value.
 */
const validate = (schemaMap) => (req, res, next) => {
  const segments = ['body', 'params', 'query'];

  for (const segment of segments) {
    const schema = schemaMap[segment];
    if (!schema) continue;

    const { error, value } = schema.validate(req[segment], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message.replace(/"/g, ''),
      }));
      return next(ApiError.badRequest('Validation failed', details));
    }

    // Some Express versions expose req.query as a getter-only property; assign
    // per-key to avoid "Cannot set property" while still using coerced values.
    if (segment === 'query') {
      Object.keys(req.query).forEach((k) => delete req.query[k]);
      Object.assign(req.query, value);
    } else {
      req[segment] = value;
    }
  }

  return next();
};

module.exports = { validate };

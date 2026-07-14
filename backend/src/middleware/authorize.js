'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Role guard. Usage: authorize(ROLES.ADMIN) or authorize(ROLES.ADMIN, ROLES.BUYER).
 * Must run after `authenticate`, which populates req.user.
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized());
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have access to this resource'));
  }
  return next();
};

module.exports = { authorize };

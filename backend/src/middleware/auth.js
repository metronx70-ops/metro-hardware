'use strict';

const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/token');
const { USER_STATUS } = require('../config/constants');

/**
 * Authentication middleware.
 * 1. Reads the Bearer token from the Authorization header.
 * 2. Verifies the JWT signature.
 * 3. Loads the user and compares the token's saltKey with the DB saltKey.
 *    A mismatch means the token was invalidated (logout / forced logout).
 * On success, attaches the user document to req.user.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) {
    throw ApiError.unauthorized('Authentication token missing');
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  // saltKey is select:false, so request it explicitly for comparison.
  const user = await User.findById(decoded.id).select('+saltKey');
  if (!user || !user.active) {
    throw ApiError.unauthorized('Account not found or inactive');
  }

  // Defense in depth: even a validly-signed token is useless once the account
  // is no longer approved (e.g. an admin rejected it after login).
  if (user.status !== USER_STATUS.APPROVED) {
    throw ApiError.unauthorized('Account is not approved');
  }

  if (decoded.saltKey !== user.saltKey) {
    // saltKey rotated since this token was issued -> token is dead.
    throw ApiError.unauthorized('Session expired, please log in again');
  }

  // Drop saltKey before it travels further into the app.
  user.saltKey = undefined;
  req.user = user;
  next();
});

module.exports = { authenticate };

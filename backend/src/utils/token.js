'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Generate a cryptographically random saltKey. Rotating this value in the DB
 * instantly invalidates every previously issued token for that user, because
 * every authenticated request compares the token's saltKey against the DB.
 */
function generateSaltKey() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Sign a JWT. Payload carries the user id, role, and saltKey per spec.
 */
function signToken({ id, role, saltKey }) {
  return jwt.sign({ id, role, saltKey }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

/**
 * Verify and decode a JWT. Throws on invalid/expired tokens.
 */
function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

module.exports = { generateSaltKey, signToken, verifyToken };

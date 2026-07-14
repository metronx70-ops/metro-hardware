'use strict';

const Joi = require('joi');
const { normalizeIndianMobile } = require('../utils/mobile');

// Reusable MongoDB ObjectId validator.
const objectId = Joi.string().hex().length(24);

/**
 * Indian mobile validator. Accepts +91 / 10-digit / spaced forms and
 * normalizes the value to the canonical 10-digit form so everything
 * downstream (DB, auth) sees a single consistent representation.
 */
const mobile = Joi.string()
  .custom((value, helpers) => {
    const normalized = normalizeIndianMobile(value);
    if (!normalized) return helpers.error('any.invalid');
    return normalized;
  }, 'indian mobile')
  .messages({ 'any.invalid': 'Enter a valid Indian mobile number' });

// Shop name: trimmed, non-empty, max 30 characters.
const shopName = Joi.string().trim().min(1).max(30).messages({
  'string.empty': 'Shop name is required',
  'string.max': 'Shop name cannot exceed 30 characters',
});

// Optional email.
const email = Joi.string().trim().lowercase().email({ tlds: false });

// Buyers set simple passwords; enforce a minimum length only.
const password = Joi.string().min(6).max(128);

module.exports = { objectId, mobile, shopName, email, password };

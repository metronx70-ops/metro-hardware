'use strict';

/**
 * Normalize and validate an Indian mobile number.
 *
 * Accepts the common formats a shopkeeper might type:
 *   9876543210, +919876543210, 91 9876543210, 09876543210,
 *   with spaces or hyphens.
 *
 * Returns the canonical 10-digit form (e.g. "9876543210") when valid, or
 * null when the input is not a valid Indian mobile number. A valid number is
 * exactly 10 digits and starts with 6, 7, 8, or 9.
 */
function normalizeIndianMobile(input) {
  if (typeof input !== 'string' && typeof input !== 'number') return null;

  let s = String(input).trim().replace(/[\s-]/g, '');

  if (s.startsWith('+91')) s = s.slice(3);
  else if (s.startsWith('91') && s.length === 12) s = s.slice(2);
  else if (s.startsWith('0') && s.length === 11) s = s.slice(1);

  return /^[6-9]\d{9}$/.test(s) ? s : null;
}

function isValidIndianMobile(input) {
  return normalizeIndianMobile(input) !== null;
}

module.exports = { normalizeIndianMobile, isValidIndianMobile };

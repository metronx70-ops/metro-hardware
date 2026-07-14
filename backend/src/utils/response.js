'use strict';

/**
 * Uniform success envelope so the frontend can rely on a consistent shape:
 *   { success: true, message, data, meta }
 * Errors use the same envelope with success:false (see error middleware).
 */
function sendSuccess(res, { statusCode = 200, message = 'OK', data = null, meta } = {}) {
  const payload = { success: true, message, data };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
}

/**
 * Build pagination metadata from raw query values.
 */
function buildPageMeta({ page, limit, total }) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

module.exports = { sendSuccess, buildPageMeta };

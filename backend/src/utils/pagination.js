'use strict';

/**
 * Normalize pagination query parameters with sane bounds.
 * page defaults to 1, limit defaults to 12 and is capped at 100.
 */
function parsePagination(query, { defaultLimit = 12, maxLimit = 100 } = {}) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(limit) || limit < 1) limit = defaultLimit;
  if (limit > maxLimit) limit = maxLimit;

  return { page, limit, skip: (page - 1) * limit };
}

module.exports = { parsePagination };

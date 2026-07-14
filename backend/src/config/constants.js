'use strict';

/**
 * Shared domain constants. Keeping these fixed server-side means the frontend
 * and backend agree on the same enumerations (categories, roles, statuses).
 */

const ROLES = Object.freeze({
  ADMIN: 'admin',
  BUYER: 'buyer',
});

// Account approval lifecycle for self-registered buyers.
const USER_STATUS = Object.freeze({
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
});

const USER_STATUS_LIST = Object.values(USER_STATUS);

const ORDER_STATUS = Object.freeze({
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
});

const ORDER_STATUS_LIST = Object.values(ORDER_STATUS);

// Fixed category list per spec.
const CATEGORIES = Object.freeze([
  'Bathroom Accessories',
  'Pipes',
  'Fittings',
  'Screws',
  'Fasteners',
  'Tools',
  'Plumbing',
  'Electrical',
  'Hardware Accessories',
]);

// Allowed status transitions. Delivered/Cancelled are terminal states.
const ORDER_STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.PACKED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PACKED]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
});

module.exports = {
  ROLES,
  USER_STATUS,
  USER_STATUS_LIST,
  ORDER_STATUS,
  ORDER_STATUS_LIST,
  ORDER_STATUS_TRANSITIONS,
  CATEGORIES,
};

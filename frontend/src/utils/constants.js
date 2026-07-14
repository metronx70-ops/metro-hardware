// Frontend mirrors of backend enumerations plus UI-only mappings.

export const ROLES = {
  ADMIN: 'admin',
  BUYER: 'buyer',
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Packed',
  'Delivered',
  'Cancelled',
];

// Which badge class each status maps to.
export const ORDER_STATUS_BADGE = {
  Pending: 'badge-warning',
  Confirmed: 'badge-primary',
  Packed: 'badge-primary',
  Delivered: 'badge-success',
  Cancelled: 'badge-danger',
};

// Allowed forward transitions (mirrors backend so the admin UI only offers
// valid next statuses).
export const ORDER_STATUS_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Packed', 'Cancelled'],
  Packed: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

export const TOKEN_KEY = 'mh_token';
export const USER_KEY = 'mh_user';

'use strict';

const Joi = require('joi');
const { mobile, shopName, email, password } = require('./common');

// Unified authentication form: register-or-login in one submission.
const access = {
  body: Joi.object({
    shopName: shopName.required(),
    mobile: mobile.required(),
    password: password.required(),
    email: email.optional().allow('', null),
  }),
};

// Legacy login (kept for backward compatibility): mobile + password only.
const login = {
  body: Joi.object({
    mobile: mobile.required(),
    password: Joi.string().required(),
  }),
};

// Admin creates buyers directly (created as Approved).
const createBuyer = {
  body: Joi.object({
    name: shopName.required(),
    mobile: mobile.required(),
    password: password.required(),
    email: email.optional().allow('', null),
  }),
};

const changePassword = {
  body: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: password.required(),
  }),
};

module.exports = { access, login, createBuyer, changePassword };

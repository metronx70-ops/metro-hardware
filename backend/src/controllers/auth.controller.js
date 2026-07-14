'use strict';

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const authService = require('../services/auth.service');

// Unified register-or-login endpoint (single auth form on the landing page).
const access = asyncHandler(async (req, res) => {
  const result = await authService.access(req.body);
  const statusCode = result.outcome === 'registered' ? 201 : 200;
  sendSuccess(res, { statusCode, message: result.message, data: result });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  sendSuccess(res, { message: 'Login successful', data: result });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  sendSuccess(res, { message: 'Logged out successfully' });
});

const me = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: authService.publicUser(req.user) });
});

const createBuyer = asyncHandler(async (req, res) => {
  const user = await authService.createBuyer(req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Buyer created successfully',
    data: user,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(req.user._id, req.body);
  sendSuccess(res, { message: 'Password updated', data: result });
});

module.exports = { access, login, logout, me, createBuyer, changePassword };

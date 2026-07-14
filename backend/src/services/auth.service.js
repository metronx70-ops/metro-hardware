'use strict';

const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/token');
const { ROLES, USER_STATUS } = require('../config/constants');

/**
 * Shape a user document for API responses (never leaks password/saltKey).
 */
function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    mobile: user.mobile,
    email: user.email || null,
    role: user.role,
    status: user.status,
    addresses: user.addresses,
    createdAt: user.createdAt,
  };
}

/**
 * Unified authentication entry point (single login/signup form).
 *
 * - Unknown mobile        -> create a Pending buyer, return { outcome: 'registered' }.
 * - Existing + Pending    -> { outcome: 'pending' } (no token).
 * - Existing + Rejected   -> { outcome: 'rejected' } (no token).
 * - Existing + Approved   -> verify password, return { outcome: 'authenticated', token, user }.
 *
 * The mobile is already normalized to canonical 10-digit form by validation,
 * so `findOne` can never create a duplicate for the same number.
 */
async function access({ shopName, mobile, password, email }) {
  const existing = await User.findOne({ mobile }).select('+password +saltKey');

  if (!existing) {
    // New self-registration — created inactive until an admin approves.
    await User.create({
      name: shopName,
      mobile,
      password,
      email: email || null,
      role: ROLES.BUYER,
      status: USER_STATUS.PENDING,
    });
    return {
      outcome: 'registered',
      message:
        'Your registration has been submitted. Your account will be activated once approved by the administrator.',
    };
  }

  if (existing.status === USER_STATUS.PENDING) {
    return { outcome: 'pending', message: 'Your account is awaiting admin approval.' };
  }

  if (existing.status === USER_STATUS.REJECTED) {
    return {
      outcome: 'rejected',
      message: 'Your account has been rejected. Please contact the administrator.',
    };
  }

  // Approved — authenticate with the password.
  const ok = await existing.comparePassword(password);
  if (!ok) {
    throw ApiError.unauthorized('Invalid mobile number or password');
  }

  const token = signToken({
    id: existing._id,
    role: existing.role,
    saltKey: existing.saltKey,
  });
  return { outcome: 'authenticated', token, user: publicUser(existing) };
}

/**
 * Authenticate by mobile + password. Works for both admin and buyer since
 * there is a single login endpoint; the returned token carries the role.
 */
async function login({ mobile, password }) {
  // Need password + saltKey which are select:false by default.
  const user = await User.findOne({ mobile }).select('+password +saltKey');
  if (!user || !user.active) {
    throw ApiError.unauthorized('Invalid mobile number or password');
  }

  if (user.status !== USER_STATUS.APPROVED) {
    throw ApiError.forbidden('Your account is not approved for login yet');
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    throw ApiError.unauthorized('Invalid mobile number or password');
  }

  const token = signToken({ id: user._id, role: user.role, saltKey: user.saltKey });
  return { token, user: publicUser(user) };
}

/**
 * Logout by rotating the saltKey, which invalidates every existing token.
 */
async function logout(userId) {
  const user = await User.findById(userId).select('+saltKey');
  if (!user) throw ApiError.notFound('User not found');
  user.rotateSaltKey();
  await user.save();
}

/**
 * Admin-only buyer creation. Admin-created accounts are Approved immediately.
 */
async function createBuyer({ name, mobile, password, email }) {
  const exists = await User.findOne({ mobile });
  if (exists) throw ApiError.conflict('A user with this mobile already exists');

  const user = await User.create({
    name,
    mobile,
    password,
    email: email || null,
    role: ROLES.BUYER,
    status: USER_STATUS.APPROVED,
  });
  return publicUser(user);
}

/**
 * Change own password and rotate saltKey (log out other sessions).
 */
async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password +saltKey');
  if (!user) throw ApiError.notFound('User not found');

  const ok = await user.comparePassword(currentPassword);
  if (!ok) throw ApiError.badRequest('Current password is incorrect');

  user.password = newPassword;
  user.rotateSaltKey();
  await user.save();

  const token = signToken({ id: user._id, role: user.role, saltKey: user.saltKey });
  return { token };
}

module.exports = { access, login, logout, createBuyer, changePassword, publicUser };

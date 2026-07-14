'use strict';

const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { ROLES, USER_STATUS } = require('../config/constants');
const { parsePagination } = require('../utils/pagination');
const emailService = require('./email.service');

/**
 * Shape a user document for admin listing (no secrets).
 */
function adminUser(user) {
  return {
    id: user._id,
    name: user.name,
    mobile: user.mobile,
    email: user.email || null,
    role: user.role,
    status: user.status,
    addressCount: user.addresses?.length || 0,
    createdAt: user.createdAt,
  };
}

/**
 * List all registered users for the admin panel, with search + status filter.
 */
async function listUsers(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.role) filter.role = query.role;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { mobile: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return { items: users.map(adminUser), page, limit, total };
}

// Load a user or throw. Admins are protected from status/delete actions.
async function loadTarget(id) {
  const user = await User.findById(id).select('+saltKey');
  if (!user) throw ApiError.notFound('User not found');
  if (user.role === ROLES.ADMIN) {
    throw ApiError.forbidden('Admin accounts cannot be modified here');
  }
  return user;
}

/**
 * Approve a user. Sets status to Approved and emails them if an address exists.
 */
async function approveUser(id) {
  const user = await loadTarget(id);
  if (user.status !== USER_STATUS.APPROVED) {
    user.status = USER_STATUS.APPROVED;
    user.active = true;
    await user.save();
    // Best-effort; never blocks or fails the approval.
    if (user.email) {
      emailService.sendApprovalEmail(user);
    }

  }
  return adminUser(user);
}

/**
 * Reject a user. Rotates the saltKey so any existing session is invalidated.
 */
async function rejectUser(id) {
  const user = await loadTarget(id);
  user.status = USER_STATUS.REJECTED;
  user.rotateSaltKey();
  await user.save();
  return adminUser(user);
}

async function deleteUser(id) {
  const user = await loadTarget(id);
  await user.deleteOne();
  return adminUser(user);
}

module.exports = { listUsers, approveUser, rejectUser, deleteUser };

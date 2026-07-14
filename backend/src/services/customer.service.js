'use strict';

const User = require('../models/User');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');
const { parsePagination } = require('../utils/pagination');

/**
 * Admin customer list, enriched with order counts and last-order time.
 */
async function listCustomers(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { role: ROLES.BUYER };
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { mobile: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  // Attach order stats for the visible page only.
  const ids = users.map((u) => u._id);
  const stats = await Order.aggregate([
    { $match: { customer: { $in: ids } } },
    {
      $group: {
        _id: '$customer',
        totalOrders: { $sum: 1 },
        lastOrder: { $max: '$createdAt' },
      },
    },
  ]);
  const statMap = new Map(stats.map((s) => [String(s._id), s]));

  const items = users.map((u) => {
    const s = statMap.get(String(u._id));
    return {
      id: u._id,
      name: u.name,
      mobile: u.mobile,
      addresses: u.addresses,
      totalOrders: s?.totalOrders || 0,
      lastOrder: s?.lastOrder || null,
      createdAt: u.createdAt,
    };
  });

  return { items, page, limit, total };
}

async function getCustomer(id) {
  const user = await User.findOne({ _id: id, role: ROLES.BUYER });
  if (!user) throw ApiError.notFound('Customer not found');
  const [totalOrders, lastOrderDoc] = await Promise.all([
    Order.countDocuments({ customer: id }),
    Order.findOne({ customer: id }).sort({ createdAt: -1 }).select('createdAt'),
  ]);
  return {
    id: user._id,
    name: user.name,
    mobile: user.mobile,
    addresses: user.addresses,
    totalOrders,
    lastOrder: lastOrderDoc?.createdAt || null,
    createdAt: user.createdAt,
  };
}

/* ----------------------------- Address CRUD ----------------------------- */

async function listAddresses(userId) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return user.addresses;
}

async function addAddress(userId, { title, address }) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  user.addresses.push({ title, address });
  await user.save();
  return user.addresses;
}

async function updateAddress(userId, addressId, { title, address }) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  const entry = user.addresses.id(addressId);
  if (!entry) throw ApiError.notFound('Address not found');
  entry.title = title;
  entry.address = address;
  await user.save();
  return user.addresses;
}

async function deleteAddress(userId, addressId) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  const entry = user.addresses.id(addressId);
  if (!entry) throw ApiError.notFound('Address not found');
  entry.deleteOne();
  await user.save();
  return user.addresses;
}

module.exports = {
  listCustomers,
  getCustomer,
  listAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
};

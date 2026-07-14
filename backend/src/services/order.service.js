'use strict';

const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { parsePagination } = require('../utils/pagination');
const {
  ORDER_STATUS,
  ORDER_STATUS_TRANSITIONS,
} = require('../config/constants');

/**
 * Generate a human-friendly order number. Combines a date stamp with a short
 * random suffix; uniqueness is guaranteed by the unique index (we retry on
 * the rare collision).
 */
function makeOrderNumber() {
  const now = new Date();
  const stamp =
    `${now.getFullYear()}` +
    `${String(now.getMonth() + 1).padStart(2, '0')}` +
    `${String(now.getDate()).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MH-${stamp}-${rand}`;
}

/**
 * Resolve the unit price for a cart line, pricing strictly from the DB so a
 * tampered client price can never be honored.
 */
function resolveLine(product, variantId, quantity) {
  if (!product.active) {
    throw ApiError.badRequest(`Product "${product.title}" is not available`);
  }

  const hasVariants = product.variants && product.variants.length > 0;
  let price;
  let variantName = null;
  let resolvedVariantId = null;

  if (hasVariants) {
    if (!variantId) {
      throw ApiError.badRequest(`Please select a variant for "${product.title}"`);
    }
    const variant = product.variants.id(variantId);
    if (!variant) {
      throw ApiError.badRequest(`Invalid variant for "${product.title}"`);
    }
    price = variant.price;
    variantName = variant.name;
    resolvedVariantId = variant._id;
  } else {
    if (product.basePrice === null || product.basePrice === undefined) {
      throw ApiError.badRequest(`Product "${product.title}" has no price set`);
    }
    price = product.basePrice;
  }

  return {
    product: product._id,
    title: product.title,
    variantId: resolvedVariantId,
    variantName,
    price,
    quantity,
    lineTotal: price * quantity,
  };
}

/**
 * Place an order for a buyer. Prices and totals are computed server-side.
 */
async function placeOrder(user, { items, addressId }) {
  const address = user.addresses.id(addressId);
  if (!address) {
    throw ApiError.badRequest('Selected address was not found');
  }

  // Batch-load all referenced products.
  const productIds = [...new Set(items.map((i) => String(i.product)))];
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const lines = items.map((item) => {
    const product = productMap.get(String(item.product));
    if (!product) {
      throw ApiError.badRequest('One or more products no longer exist');
    }
    return resolveLine(product, item.variantId, item.quantity);
  });

  const totalAmount = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  // Retry once on the astronomically unlikely order-number collision.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const order = await Order.create({
        orderNumber: makeOrderNumber(),
        customer: user._id,
        customerName: user.name,
        customerMobile: user.mobile,
        items: lines,
        address: { title: address.title, address: address.address },
        totalAmount,
        status: ORDER_STATUS.PENDING,
      });
      return order;
    } catch (err) {
      if (err.code === 11000 && attempt < 2) continue;
      throw err;
    }
  }
  // Unreachable, but keeps linters happy.
  throw ApiError.conflict('Could not create order, please retry');
}

/**
 * List orders. Admins see all; buyers are scoped to their own via `customerId`.
 */
async function listOrders(query, { customerId = null } = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (customerId) filter.customer = customerId;
  if (query.status) filter.status = query.status;
  if (query.search) {
    filter.$or = [
      { orderNumber: { $regex: query.search, $options: 'i' } },
      { customerName: { $regex: query.search, $options: 'i' } },
      { customerMobile: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return { items, page, limit, total };
}

async function getOrder(id, { customerId = null } = {}) {
  const filter = { _id: id };
  if (customerId) filter.customer = customerId;
  const order = await Order.findOne(filter);
  if (!order) throw ApiError.notFound('Order not found');
  return order;
}

/**
 * Admin updates order status, enforcing the allowed transition graph.
 */
async function updateStatus(id, nextStatus) {
  const order = await Order.findById(id);
  if (!order) throw ApiError.notFound('Order not found');

  if (order.status === nextStatus) return order;

  const allowed = ORDER_STATUS_TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw ApiError.badRequest(
      `Cannot change status from ${order.status} to ${nextStatus}`
    );
  }

  order.status = nextStatus;
  await order.save();
  return order;
}

/**
 * Aggregate order stats used by the admin dashboard.
 */
async function getDashboardStats() {
  const [totalOrders, byStatus, revenueAgg, totalCustomers, totalProducts] =
    await Promise.all([
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: { $ne: ORDER_STATUS.CANCELLED } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      User.countDocuments({ role: 'buyer' }),
      Product.countDocuments(),
    ]);

  const statusCounts = byStatus.reduce((acc, s) => {
    acc[s._id] = s.count;
    return acc;
  }, {});

  return {
    totalOrders,
    totalCustomers,
    totalProducts,
    revenue: revenueAgg[0]?.total || 0,
    statusCounts,
  };
}

module.exports = {
  placeOrder,
  listOrders,
  getOrder,
  updateStatus,
  getDashboardStats,
};

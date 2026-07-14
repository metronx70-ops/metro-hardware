'use strict';

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPageMeta } = require('../utils/response');
const orderService = require('../services/order.service');

// Buyer places an order from the cart.
const place = asyncHandler(async (req, res) => {
  const order = await orderService.placeOrder(req.user, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Order placed successfully',
    data: order,
  });
});

// Buyer order history (scoped to the logged-in customer).
const myOrders = asyncHandler(async (req, res) => {
  const { items, page, limit, total } = await orderService.listOrders(req.query, {
    customerId: req.user._id,
  });
  sendSuccess(res, { data: items, meta: buildPageMeta({ page, limit, total }) });
});

const myOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.params.id, {
    customerId: req.user._id,
  });
  sendSuccess(res, { data: order });
});

// Admin: all orders.
const list = asyncHandler(async (req, res) => {
  const { items, page, limit, total } = await orderService.listOrders(req.query);
  sendSuccess(res, { data: items, meta: buildPageMeta({ page, limit, total }) });
});

const getOne = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.params.id);
  sendSuccess(res, { data: order });
});

const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body.status);
  sendSuccess(res, { message: 'Order status updated', data: order });
});

const dashboard = asyncHandler(async (req, res) => {
  const stats = await orderService.getDashboardStats();
  sendSuccess(res, { data: stats });
});

module.exports = {
  place,
  myOrders,
  myOrder,
  list,
  getOne,
  updateStatus,
  dashboard,
};

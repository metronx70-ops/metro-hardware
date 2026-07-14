'use strict';

const express = require('express');
const authRoutes = require('./auth.routes');
const productRoutes = require('./product.routes');
const orderRoutes = require('./order.routes');
const customerRoutes = require('./customer.routes');
const userRoutes = require('./user.routes');
const { CATEGORIES } = require('../config/constants');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

router.get('/health', (req, res) =>
  sendSuccess(res, { message: 'API is healthy', data: { uptime: process.uptime() } })
);

// Fixed reference data for the frontend (category dropdowns/filters).
router.get('/categories', (req, res) =>
  sendSuccess(res, { data: CATEGORIES })
);

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/customers', customerRoutes);
router.use('/users', userRoutes);

module.exports = router;

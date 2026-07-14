'use strict';

const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const orderValidation = require('../validations/order.validation');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(authenticate);

/* ------------------------------ Buyer ---------------------------------- */

router.post(
  '/',
  authorize(ROLES.BUYER),
  validate(orderValidation.create),
  orderController.place
);

router.get(
  '/mine',
  authorize(ROLES.BUYER),
  validate(orderValidation.list),
  orderController.myOrders
);

router.get(
  '/mine/:id',
  authorize(ROLES.BUYER),
  validate(orderValidation.idParam),
  orderController.myOrder
);

/* ------------------------------ Admin ---------------------------------- */

router.get('/stats', authorize(ROLES.ADMIN), orderController.dashboard);

router.get(
  '/',
  authorize(ROLES.ADMIN),
  validate(orderValidation.list),
  orderController.list
);

router.get(
  '/:id',
  authorize(ROLES.ADMIN),
  validate(orderValidation.idParam),
  orderController.getOne
);

router.patch(
  '/:id/status',
  authorize(ROLES.ADMIN),
  validate(orderValidation.updateStatus),
  orderController.updateStatus
);

module.exports = router;

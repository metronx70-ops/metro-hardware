'use strict';

const express = require('express');
const customerController = require('../controllers/customer.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const customerValidation = require('../validations/customer.validation');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(authenticate);

/* ---------------- Buyer: own address book (/customers/me/*) ------------- */

router.get('/me/addresses', authorize(ROLES.BUYER), customerController.listAddresses);

router.post(
  '/me/addresses',
  authorize(ROLES.BUYER),
  validate(customerValidation.address),
  customerController.addAddress
);

router.put(
  '/me/addresses/:addressId',
  authorize(ROLES.BUYER),
  validate(customerValidation.addressWithParam),
  customerController.updateAddress
);

router.delete(
  '/me/addresses/:addressId',
  authorize(ROLES.BUYER),
  validate(customerValidation.addressIdParam),
  customerController.deleteAddress
);

/* ------------------------- Admin: customers ---------------------------- */

router.get(
  '/',
  authorize(ROLES.ADMIN),
  validate(customerValidation.list),
  customerController.list
);

router.get(
  '/:id',
  authorize(ROLES.ADMIN),
  validate(customerValidation.idParam),
  customerController.getOne
);

module.exports = router;

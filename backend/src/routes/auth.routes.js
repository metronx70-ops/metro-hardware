'use strict';

const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const authValidation = require('../validations/auth.validation');
const { ROLES } = require('../config/constants');

const router = express.Router();

// Unified register-or-login endpoint used by the landing-page auth modal.
router.post('/access', validate(authValidation.access), authController.access);

// Legacy login endpoint (mobile + password), kept for backward compatibility.
router.post('/login', validate(authValidation.login), authController.login);

// Authenticated session endpoints.
router.get('/me', authenticate, authController.me);
router.post('/logout', authenticate, authController.logout);
router.post(
  '/change-password',
  authenticate,
  validate(authValidation.changePassword),
  authController.changePassword
);

// Admin creates buyer accounts (closed portal, no self-registration).
router.post(
  '/buyers',
  authenticate,
  authorize(ROLES.ADMIN),
  validate(authValidation.createBuyer),
  authController.createBuyer
);

module.exports = router;

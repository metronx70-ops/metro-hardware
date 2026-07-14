'use strict';

const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const userValidation = require('../validations/user.validation');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All user-management routes are admin-only.
router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/', validate(userValidation.list), userController.list);
router.patch('/:id/approve', validate(userValidation.idParam), userController.approve);
router.patch('/:id/reject', validate(userValidation.idParam), userController.reject);
router.delete('/:id', validate(userValidation.idParam), userController.remove);

module.exports = router;

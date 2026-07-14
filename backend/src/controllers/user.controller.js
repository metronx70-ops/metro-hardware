'use strict';

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPageMeta } = require('../utils/response');
const userService = require('../services/user.service');

const list = asyncHandler(async (req, res) => {
  const { items, page, limit, total } = await userService.listUsers(req.query);
  sendSuccess(res, { data: items, meta: buildPageMeta({ page, limit, total }) });
});

const approve = asyncHandler(async (req, res) => {
  const user = await userService.approveUser(req.params.id);
  sendSuccess(res, { message: 'User approved', data: user });
});

const reject = asyncHandler(async (req, res) => {
  const user = await userService.rejectUser(req.params.id);
  sendSuccess(res, { message: 'User rejected', data: user });
});

const remove = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  sendSuccess(res, { message: 'User deleted' });
});

module.exports = { list, approve, reject, remove };

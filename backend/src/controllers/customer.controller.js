'use strict';

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPageMeta } = require('../utils/response');
const customerService = require('../services/customer.service');

/* -------------------------- Admin: customers --------------------------- */

const list = asyncHandler(async (req, res) => {
  const { items, page, limit, total } = await customerService.listCustomers(
    req.query
  );
  sendSuccess(res, { data: items, meta: buildPageMeta({ page, limit, total }) });
});

const getOne = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomer(req.params.id);
  sendSuccess(res, { data: customer });
});

/* --------------------- Buyer: own address book ------------------------- */

const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await customerService.listAddresses(req.user._id);
  sendSuccess(res, { data: addresses });
});

const addAddress = asyncHandler(async (req, res) => {
  const addresses = await customerService.addAddress(req.user._id, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Address added',
    data: addresses,
  });
});

const updateAddress = asyncHandler(async (req, res) => {
  const addresses = await customerService.updateAddress(
    req.user._id,
    req.params.addressId,
    req.body
  );
  sendSuccess(res, { message: 'Address updated', data: addresses });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const addresses = await customerService.deleteAddress(
    req.user._id,
    req.params.addressId
  );
  sendSuccess(res, { message: 'Address deleted', data: addresses });
});

module.exports = {
  list,
  getOne,
  listAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
};

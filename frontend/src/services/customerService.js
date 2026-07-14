import apiClient from './apiClient';

function qs(params = {}) {
  const clean = Object.entries(params).filter(
    ([, v]) => v !== '' && v !== null && v !== undefined
  );
  return clean.length ? `?${new URLSearchParams(clean).toString()}` : '';
}

const customerService = {
  // Admin
  list: (params) => apiClient.get(`/customers${qs(params)}`).then((r) => r.data),
  get: (id) => apiClient.get(`/customers/${id}`).then((r) => r.data.data),

  // Buyer address book
  listAddresses: () =>
    apiClient.get('/customers/me/addresses').then((r) => r.data.data),
  addAddress: (payload) =>
    apiClient.post('/customers/me/addresses', payload).then((r) => r.data.data),
  updateAddress: (addressId, payload) =>
    apiClient
      .put(`/customers/me/addresses/${addressId}`, payload)
      .then((r) => r.data.data),
  deleteAddress: (addressId) =>
    apiClient
      .delete(`/customers/me/addresses/${addressId}`)
      .then((r) => r.data.data),
};

export default customerService;

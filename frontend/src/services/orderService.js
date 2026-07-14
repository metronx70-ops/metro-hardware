import apiClient from './apiClient';

function qs(params = {}) {
  const clean = Object.entries(params).filter(
    ([, v]) => v !== '' && v !== null && v !== undefined
  );
  return clean.length ? `?${new URLSearchParams(clean).toString()}` : '';
}

const orderService = {
  // Buyer
  place: (payload) => apiClient.post('/orders', payload).then((r) => r.data.data),
  myOrders: (params) =>
    apiClient.get(`/orders/mine${qs(params)}`).then((r) => r.data),
  myOrder: (id) => apiClient.get(`/orders/mine/${id}`).then((r) => r.data.data),

  // Admin
  list: (params) => apiClient.get(`/orders${qs(params)}`).then((r) => r.data),
  get: (id) => apiClient.get(`/orders/${id}`).then((r) => r.data.data),
  updateStatus: (id, status) =>
    apiClient.patch(`/orders/${id}/status`, { status }).then((r) => r.data.data),
  stats: () => apiClient.get('/orders/stats').then((r) => r.data.data),
};

export default orderService;

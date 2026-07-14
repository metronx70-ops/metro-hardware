import apiClient from './apiClient';

// Build query string from a params object, dropping empty values.
function qs(params = {}) {
  const clean = Object.entries(params).filter(
    ([, v]) => v !== '' && v !== null && v !== undefined
  );
  return clean.length ? `?${new URLSearchParams(clean).toString()}` : '';
}

const productService = {
  // Buyer catalog (active only).
  catalog: (params) =>
    apiClient.get(`/products/catalog${qs(params)}`).then((r) => r.data),

  // Admin list (all).
  list: (params) => apiClient.get(`/products${qs(params)}`).then((r) => r.data),

  get: (id) => apiClient.get(`/products/${id}`).then((r) => r.data.data),

  // create/update take a FormData instance (images + JSON fields).
  create: (formData) =>
    apiClient
      .post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data),

  update: (id, formData) =>
    apiClient
      .put(`/products/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data),

  setActive: (id, active) =>
    apiClient.patch(`/products/${id}/active`, { active }).then((r) => r.data.data),

  remove: (id) => apiClient.delete(`/products/${id}`).then((r) => r.data),
};

export default productService;

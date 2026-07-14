import apiClient from './apiClient';

function qs(params = {}) {
  const clean = Object.entries(params).filter(
    ([, v]) => v !== '' && v !== null && v !== undefined
  );
  return clean.length ? `?${new URLSearchParams(clean).toString()}` : '';
}

// Admin user management (approve / reject / delete).
const userService = {
  list: (params) => apiClient.get(`/users${qs(params)}`).then((r) => r.data),
  approve: (id) => apiClient.patch(`/users/${id}/approve`).then((r) => r.data.data),
  reject: (id) => apiClient.patch(`/users/${id}/reject`).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/users/${id}`).then((r) => r.data),
};

export default userService;

import apiClient from './apiClient';

const authService = {
  // Unified register-or-login. Returns { outcome, message, token?, user? }.
  access: (payload) => apiClient.post('/auth/access', payload).then((r) => r.data.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data.data),
  createBuyer: (payload) =>
    apiClient.post('/auth/buyers', payload).then((r) => r.data.data),
  changePassword: (payload) =>
    apiClient.post('/auth/change-password', payload).then((r) => r.data.data),
};

export default authService;

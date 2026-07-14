import axios from 'axios';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';

/**
 * Central Axios instance. Interceptors attach the JWT on every request and
 * force a logout on 401 so an invalidated saltKey (server-side logout) is
 * handled gracefully across tabs.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Request: attach bearer token from LocalStorage.
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response: normalize errors and handle auth expiry.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    // Token invalid/expired (e.g. saltKey rotated). Clear session and bounce
    // to the landing page (which hosts the auth modal). We only redirect when
    // a token was actually present, so failed sign-in attempts on the landing
    // page surface their error in the modal instead of reloading the page.
    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      if (window.location.pathname !== '/') {
        window.location.assign('/?signin=1');
      }
    }

    // Surface a consistent error object to callers.
    const normalized = {
      status,
      message: data?.message || error.message || 'Something went wrong',
      details: data?.details,
    };
    return Promise.reject(normalized);
  }
);

export default apiClient;

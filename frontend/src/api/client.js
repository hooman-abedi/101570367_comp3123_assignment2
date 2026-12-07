import axios from 'axios';
import { getToken, clearSession } from '../utils/session';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

// One shared Axios instance for the whole app
const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 15000,
});

// Attach the JWT as a Bearer token on every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 from a protected endpoint: clear the session and tell the app to go to /login.
// (Login itself also returns 401 for bad credentials; that must not trigger a logout.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthCall = url.includes('/user/login') || url.includes('/user/signup');
    if (status === 401 && !isAuthCall) {
      clearSession();
      window.dispatchEvent(
        new CustomEvent('auth:expired', {
          detail: error.response?.data?.message || 'Your session has expired. Please log in again.',
        })
      );
    }
    return Promise.reject(error);
  }
);

// Builds a full URL for a stored "/uploads/..." picture path
export const pictureUrl = (path) => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};

export default api;

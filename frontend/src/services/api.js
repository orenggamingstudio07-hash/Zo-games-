import axios from 'axios';

const envApiUrl = import.meta.env.VITE_API_URL;
const isRemoteHost =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';
const API_URL =
  isRemoteHost && (!envApiUrl || envApiUrl.includes('localhost'))
    ? '/api/v1'
    : envApiUrl || '/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pv_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const status = error?.response?.status;
    if (!original || original._retry || status !== 401) {
      return Promise.reject(error);
    }
    const url = original.url || '';
    if (url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem('pv_refresh_token');
    if (!refreshToken) {
      localStorage.removeItem('pv_access_token');
      localStorage.removeItem('pv_user');
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${API_URL}/auth/refresh`, { refreshToken })
          .then((res) => {
            const data = res.data?.data;
            if (!data?.accessToken) throw new Error('Refresh failed');
            localStorage.setItem('pv_access_token', data.accessToken);
            if (data.refreshToken) localStorage.setItem('pv_refresh_token', data.refreshToken);
            if (data.user) localStorage.setItem('pv_user', JSON.stringify(data.user));
            return data.accessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }
      const newToken = await refreshPromise;
      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch {
      localStorage.removeItem('pv_access_token');
      localStorage.removeItem('pv_refresh_token');
      localStorage.removeItem('pv_user');
      return Promise.reject(error);
    }
  }
);

export function getApiError(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || fallback;
}

import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error('VITE_API_URL debe configurarse al compilar el frontend de producción.');
}

const apiBaseURL = (
  configuredApiUrl || (import.meta.env.DEV ? 'http://localhost:4000/api' : '')
).replace(/\/+$/, '');

export const api = axios.create({
  baseURL: apiBaseURL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError<{ code?: unknown }>(error) &&
      error.response?.status === 403 &&
      error.response.data?.code === 'ACCOUNT_DISABLED'
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);
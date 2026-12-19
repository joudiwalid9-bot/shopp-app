import axios from 'axios';

const TOKEN_KEY = 'tag.token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

const client = axios.create({
  // In dev the Vite proxy forwards /api to the backend (same-origin).
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attach the bearer token to every request when present.
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// A 401 on anything other than a login/register attempt means a dead token.
client.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');
    if (status === 401 && !isAuthAttempt && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

// Pull a readable message out of an error, including the express-validator
// shape ({ message, errors: [{ field, message }] }).
export function errMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (Array.isArray(data.errors) && data.errors.length) {
    return data.errors[0].message || data.message || fallback;
  }
  return data.message || fallback;
}

export default client;

// ============================================================
// HelpDesk Pro - API Service Layer
// ============================================================
import { APP_CONFIG } from '@/lib/config';

// ---- Token helpers ----
export const getToken = (): string | null =>
  localStorage.getItem(APP_CONFIG.TOKEN_KEY);

export const setToken = (token: string) =>
  localStorage.setItem(APP_CONFIG.TOKEN_KEY, token);

export const clearToken = () =>
  localStorage.removeItem(APP_CONFIG.TOKEN_KEY);

// ---- Listeners for 401 auto-logout ----
type LogoutCallback = () => void;
let onUnauthorized: LogoutCallback | null = null;

export const registerUnauthorizedHandler = (cb: LogoutCallback) => {
  onUnauthorized = cb;
};

// ---- Core fetch wrapper ----
const buildHeaders = (extra?: Record<string, string>): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extra,
  };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const fetchWithTimeout = (url: string, options: RequestInit, timeout: number): Promise<Response> => {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
      reject(new ApiError('Request timed out', 408));
    }, timeout);

    fetch(url, { ...options, signal: controller.signal })
      .then(resolve)
      .catch((err) => {
        if (err.name === 'AbortError') {
          reject(new ApiError('Request timed out', 408));
        } else {
          reject(new ApiError(err.message || 'Network error', 0));
        }
      })
      .finally(() => clearTimeout(timer));
  });
};

const request = async (
  method: string,
  path: string,
  body?: any,
  retries = APP_CONFIG.MAX_RETRIES
): Promise<any> => {
  const url = `${APP_CONFIG.API_BASE_URL}${path}`;
  const options: RequestInit = {
    method,
    headers: buildHeaders(),
  };
  if (body) options.body = JSON.stringify(body);

  let lastError: any;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, options, APP_CONFIG.REQUEST_TIMEOUT);

      // Handle 401 - trigger auto-logout
      if (res.status === 401) {
        clearToken();
        localStorage.removeItem(APP_CONFIG.USER_KEY);
        if (onUnauthorized) onUnauthorized();
        const data = await res.json().catch(() => ({}));
        throw new ApiError(data.message || 'Session expired. Please log in again.', 401, data);
      }

      // Parse JSON
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new ApiError(data.message || `Request failed (${res.status})`, res.status, data);
      }

      return data;
    } catch (err: any) {
      lastError = err;

      // Don't retry on auth errors or client errors (4xx)
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
        throw err;
      }

      // Retry on network / server errors
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1))); // exponential-ish backoff
        continue;
      }
    }
  }

  throw lastError || new ApiError('Unknown error', 0);
};

// ---- Auth API ----
export const authAPI = {
  login: (email: string, password: string) =>
    request('POST', '/auth/login', { email, password }, 0),

  register: (data: { name: string; email: string; password: string; department?: string }) =>
    request('POST', '/auth/register', data, 0),

  getMe: () => request('GET', '/auth/me', undefined, 1),

  updateProfile: (data: { name?: string; email?: string; department?: string; password?: string }) =>
    request('PUT', '/auth/profile', data, 0),
};

// ---- Ticket API ----
export const ticketAPI = {
  getAll: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return request('GET', `/tickets${query}`);
  },

  getOne: (id: string) => request('GET', `/tickets/${id}`),

  create: (data: any) => request('POST', '/tickets', data, 0),

  update: (id: string, data: any) => request('PUT', `/tickets/${id}`, data, 0),

  delete: (id: string) => request('DELETE', `/tickets/${id}`, undefined, 0),

  addComment: (id: string, content: string, isInternal = false) =>
    request('POST', `/tickets/${id}/comments`, { content, isInternal }, 0),

  getStats: () => request('GET', '/tickets/stats'),
};

// ---- User API ----
export const userAPI = {
  getAll: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return request('GET', `/users${query}`);
  },

  getOne: (id: string) => request('GET', `/users/${id}`),

  update: (id: string, data: any) => request('PUT', `/users/${id}`, data, 0),

  delete: (id: string) => request('DELETE', `/users/${id}`, undefined, 0),

  getAgents: () => request('GET', '/users/agents'),
};

// ---- Health check ----
export const healthCheck = async (): Promise<boolean> => {
  try {
    const res = await fetchWithTimeout(
      `${APP_CONFIG.API_BASE_URL}/health`,
      { method: 'GET' },
      5000
    );
    return res.ok;
  } catch {
    return false;
  }
};

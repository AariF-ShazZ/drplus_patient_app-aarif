import axios, { isAxiosError, type InternalAxiosRequestConfig } from 'axios';

import { env } from './env';
import { normalizeError } from './errors';

/**
 * Single centralized Axios instance mirroring `doctorplus-aarif/src/shared/api/api.ts`.
 * Bound to the Redux store at startup via `bindAuthStore` (no circular imports).
 */
// eslint-disable-next-line import/no-named-as-default-member
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

/** Auth routes whose 401 must NOT trigger a token refresh loop. */
const AUTH_SKIP_REFRESH = [
  '/v1/auth/login',
  '/v1/auth/register',
  '/v1/auth/logout',
  '/v1/auth/refresh',
  '/v1/auth/forgot-password',
  '/v1/auth/reset-password',
];

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export interface BoundAuthStore {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string>;
  logout: () => void;
}

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}

let authStore: BoundAuthStore | undefined;

export function bindAuthStore(next: BoundAuthStore): void {
  authStore = next;
}

function asError(reason: unknown): Error {
  return reason instanceof Error ? reason : normalizeError(reason);
}

api.interceptors.request.use((config) => {
  const accessToken = authStore?.getAccessToken();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: QueuedRequest[] = [];

function processQueue(error: Error | null, token: string | null): void {
  failedQueue.forEach((pending) => {
    if (error) {
      pending.reject(error);
    } else {
      pending.resolve(token ?? '');
    }
  });
  failedQueue = [];
}

function isAuthSkipRoute(url: string | undefined): boolean {
  return AUTH_SKIP_REFRESH.some((route) => url?.includes(route) === true);
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!isAxiosError(error) || error.config === undefined) {
      throw asError(error);
    }

    const originalRequest = error.config as RetryableRequest;

    if (error.response?.status !== 401 || originalRequest._retry === true) {
      throw error;
    }

    if (isAuthSkipRoute(originalRequest.url)) {
      throw error;
    }

    if (authStore === undefined) {
      throw error;
    }

    if (isRefreshing) {
      const token = await new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      });
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return await api(originalRequest);
    }

    isRefreshing = true;
    originalRequest._retry = true;

    try {
      const newToken = await authStore.refreshAccessToken();
      processQueue(null, newToken);
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return await api(originalRequest);
    } catch (refreshError) {
      processQueue(asError(refreshError), null);
      authStore.logout();
      throw asError(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

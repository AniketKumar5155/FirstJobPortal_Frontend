import { AUTH_SESSION_EXPIRED_EVENT } from '../types/constant.types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
  responseType?: 'json' | 'blob';
  skipAuthRefresh?: boolean;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let refreshInFlight: Promise<boolean> | null = null;

const refreshSession = (): Promise<boolean> => {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then((response) => response.ok)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
};

const dispatchSessionExpired = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
  }
};

export const apiClient = {
  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const {
      requiresAuth = true,
      responseType = 'json',
      skipAuthRefresh = false,
      headers = {},
      ...rest
    } = options;
    const requestHeaders = new Headers(headers);
    requestHeaders.set('Accept', 'application/json');
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...rest,
        credentials: 'include',
        headers: requestHeaders,
      });

      if (response.status === 401 && requiresAuth && !skipAuthRefresh) {
        if (await refreshSession()) {
          return this.request<T>(endpoint, { ...options, skipAuthRefresh: true });
        }
        dispatchSessionExpired();
      }

      if (response.status === 204) {
        return {} as T;
      }

      const contentType = response.headers.get('content-type');
      let data: unknown = null;
      if (responseType === 'blob' && response.ok) {
        data = await response.blob();
      } else if (contentType?.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        let errorMsg = response.statusText || 'Request failed';
        if (data && typeof data === 'object' && 'message' in data) {
          const msg = (data as { message?: unknown }).message;
          if (typeof msg === 'string') errorMsg = msg;
        }
        throw new ApiError(errorMsg, response.status, data);
      }

      return data as T;
    } catch (error: unknown) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        error instanceof Error ? error.message : 'Network error or backend unreachable',
        0,
      );
    }
  },

  get<T>(endpoint: string, requiresAuth = true): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', requiresAuth });
  },

  getBlob(endpoint: string): Promise<Blob> {
    return this.request<Blob>(endpoint, { method: 'GET', responseType: 'blob' });
  },

  post<T>(endpoint: string, body?: unknown, requiresAuth = true): Promise<T> {
    const headers = new Headers();
    let serializedBody: BodyInit | null | undefined;
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      serializedBody = body;
    } else if (body !== undefined) {
      headers.set('Content-Type', 'application/json');
      serializedBody = JSON.stringify(body);
    }

    return this.request<T>(endpoint, {
      method: 'POST',
      body: serializedBody,
      headers,
      requiresAuth,
    });
  },

  put<T>(endpoint: string, body?: unknown, requiresAuth = true): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      headers: { 'Content-Type': 'application/json' },
      requiresAuth,
    });
  },

  patch<T>(endpoint: string, body?: unknown, requiresAuth = true): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      headers: { 'Content-Type': 'application/json' },
      requiresAuth,
    });
  },
};

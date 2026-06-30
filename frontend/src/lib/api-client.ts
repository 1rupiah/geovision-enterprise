import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    const orgId = typeof window !== 'undefined'
      ? localStorage.getItem('currentOrganizationId')
      : null;

    if (orgId) {
      config.headers['X-Organization-Id'] = orgId;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        const refreshToken = typeof window !== 'undefined'
          ? localStorage.getItem('refreshToken')
          : null;

        if (!refreshToken) {
          if (typeof window !== 'undefined') {
            localStorage.clear();
            window.location.href = '/auth/login';
          }
          return Promise.reject(error);
        }

        refreshPromise = axios
          .post(`${API_BASE_URL}/api/v1/auth/refresh`, { refreshToken })
          .then((res) => {
            const { accessToken: newToken } = res.data.data.tokens || res.data.data;
            setAccessToken(newToken);
            if (typeof window !== 'undefined') {
              localStorage.setItem('accessToken', newToken);
            }
            return newToken;
          })
          .catch((refreshError) => {
            if (typeof window !== 'undefined') {
              localStorage.clear();
              window.location.href = '/auth/login';
            }
            return Promise.reject(refreshError);
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      try {
        const newToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch {
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

// Type-safe request helpers
export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response: AxiosResponse<{ success: boolean; data: T }> = await apiClient.get(url, config);
  return response.data.data;
}

export async function post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const response: AxiosResponse<{ success: boolean; data: T }> = await apiClient.post(url, data, config);
  return response.data.data;
}

export async function patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const response: AxiosResponse<{ success: boolean; data: T }> = await apiClient.patch(url, data, config);
  return response.data.data;
}

export async function put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const response: AxiosResponse<{ success: boolean; data: T }> = await apiClient.put(url, data, config);
  return response.data.data;
}

export async function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response: AxiosResponse<{ success: boolean; data: T }> = await apiClient.delete(url, config);
  return response.data.data;
}

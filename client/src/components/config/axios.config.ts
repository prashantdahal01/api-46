import axios from "axios";
import type { AxiosRequestConfig, AxiosRequestHeaders } from "axios";

export const ACCESS_TOKEN_KEY = "cms_access_token";
export const REFRESH_TOKEN_KEY = "cms_refresh_token";
export const USER_STORAGE_KEY = "cms_user";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8080/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) {
      const headers = (config.headers || {}) as AxiosRequestHeaders;
      headers.Authorization = `Bearer ${token}`;
      config.headers = headers;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;

type RequestOptions = AxiosRequestConfig & { file?: boolean };

const normalizeConfig = (options?: RequestOptions): AxiosRequestConfig => {
  if (!options) {
    return {};
  }

  const cfg: AxiosRequestConfig = { ...options };

  if (options.file) {
    cfg.headers = {
      ...(cfg.headers || {}),
      "Content-Type": "multipart/form-data",
    } as Record<string, string>;
  }

  return cfg;
};

export const getRequest = async <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const res = await api.get<T>(url, config);
  return res.data as T;
};

export const postRequest = async <T = unknown>(
  url: string,
  data?: any,
  options?: RequestOptions
): Promise<T> => {
  const cfg = normalizeConfig(options);
  const res = await api.post<T>(url, data, cfg);
  return res.data as T;
};

export const putRequest = async <T = unknown>(
  url: string,
  data?: any,
  options?: RequestOptions
): Promise<T> => {
  const cfg = normalizeConfig(options);
  const res = await api.put<T>(url, data, cfg);
  return res.data as T;
};

export const patchRequest = async <T = unknown>(
  url: string,
  data?: any,
  options?: RequestOptions
): Promise<T> => {
  const cfg = normalizeConfig(options);
  const res = await api.patch<T>(url, data, cfg);
  return res.data as T;
};

export const deleteRequest = async <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const res = await api.delete<T>(url, config);
  return res.data as T;
};

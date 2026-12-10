import { type AxiosError, type InternalAxiosRequestConfig, AxiosInstance } from 'axios';
import { tokenStorage } from '../storage/tokenStorage';
import { type ApiError } from '../../types';

// ⬇️ IMPORT ALL YOUR DEDICATED MICROSERVICE CLIENTS
import {
  identityClient,
  discoveryClient,
  queueClient,
  bookingClient,
  ticketClient,
  marketplaceClient,
  paymentClient,
} from './axios';

// Group them into an array so we can apply interceptors to all of them at once
const allClients: AxiosInstance[] = [
  identityClient,
  discoveryClient,
  queueClient,
  bookingClient,
  ticketClient,
  marketplaceClient,
  paymentClient,
];

let isRefreshing = false;
type QueueItem = {
  resolve: (value: string) => void;
  reject: (reason?: unknown) => void;
};
let refreshQueue: QueueItem[] = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  refreshQueue.forEach((item) => {
    if (error) {
      item.reject(error);
    } else if (token) {
      item.resolve(token);
    }
  });
  refreshQueue = [];
};

// ─── Loop through every microservice client and attach interceptors ────────

allClients.forEach((client) => {
  // 1. Request interceptor: inject Bearer token
  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      const token = await tokenStorage.getAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: AxiosError) => Promise.reject(error),
  );

  // 2. Response interceptor: handle 401 → refresh
  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

      // If the error isn't 401, or we've already retried, format it and reject
      if (error.response?.status !== 401 || originalRequest._retry) {
        const apiError: ApiError = {
          message:
            (error.response?.data as { message?: string })?.message ??
            error.message,
          code:
            (error.response?.data as { code?: string })?.code ?? 'UNKNOWN_ERROR',
          statusCode: error.response?.status ?? 0,
        };
        return Promise.reject(apiError);
      }

      // If a refresh is already happening, wait in the queue
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then((newToken) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return client(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await tokenStorage.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // 🚨 Note: We assume the 'paymentClient' handles auth in this architecture
        // Adjust this if your Spring Boot architecture has a dedicated 'auth' microservice!
        const response = await paymentClient.post<{
          accessToken: string;
          refreshToken: string;
        }>('/auth/refresh', { refreshToken });

        const { accessToken, refreshToken: newRefreshToken } = response.data;
        await tokenStorage.setTokens(accessToken, newRefreshToken);

        processQueue(null, accessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        return client(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await tokenStorage.clearTokens();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    },
  );
});
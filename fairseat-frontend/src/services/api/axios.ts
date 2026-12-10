import axios, { type InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from '../storage/tokenStorage';

const HOST = 'fairseat-prod-alb-1616703821.eu-west-1.elb.amazonaws.com';

// The API Gateway is the ONLY door we knock on now!
const GATEWAY_PORT = 80;
const TIMEOUT_MS = 15_000;

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const PUBLIC_IDENTITY_PATHS = ['/verify', '/confirm-otp', '/refresh'];

const createServiceClient = (basePath: string) => {
  const client = axios.create({
    baseURL: `http://${HOST}:${GATEWAY_PORT}${basePath}`,
    timeout: TIMEOUT_MS,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use(async (config) => {
    const isPublicAuth =
      basePath === '/v1/identity' &&
      PUBLIC_IDENTITY_PATHS.some((p) => config.url?.startsWith(p));

    if (!isPublicAuth) {
      const token = await tokenStorage.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error) || !error.config) {
        return Promise.reject(error);
      }
      const originalRequest = error.config as RetryableRequestConfig;
      const isPublicAuth =
        basePath === '/v1/identity' &&
        PUBLIC_IDENTITY_PATHS.some((p) => originalRequest.url?.startsWith(p));

      if (error.response?.status === 401 && !originalRequest._retry && !isPublicAuth) {
        originalRequest._retry = true;
        const refreshToken = await tokenStorage.getRefreshToken();
        if (refreshToken) {
          try {
            const refreshRes = await axios.post<{
              accessToken: string;
              refreshToken: string;
            }>(`http://${HOST}:${GATEWAY_PORT}/v1/identity/refresh`, {
              refreshToken,
            });
            const { accessToken, refreshToken: nextRefresh } = refreshRes.data;
            if (accessToken && nextRefresh) {
              await tokenStorage.setTokens(accessToken, nextRefresh);
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return client(originalRequest);
            }
          } catch {
            await tokenStorage.clearTokens();
          }
        }
      }
      return Promise.reject(error);
    },
  );

  return client;
};

// -----------------------------------------------------------------------------
// EXPORTED MICROSERVICE CLIENTS (All routing through port 8090)
// -----------------------------------------------------------------------------

export const identityClient = createServiceClient('/v1/identity');
export const discoveryClient = createServiceClient('/v1/games');
export const queueClient = createServiceClient('/v1/queue');
export const bookingClient = createServiceClient('/v1/bookings');
export const ticketClient = createServiceClient('/v1/tickets');
export const marketplaceClient = createServiceClient('/v1/marketplace');
export const paymentClient = createServiceClient('/v1/payments');
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 TOKEN_EXPIRED by refreshing the token automatically
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) {
          useAuthStore.getState().logout();
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const res = await axios.post('/api/auth/refresh', { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = res.data.data;

        useAuthStore.getState().setTokens(accessToken, newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Format errors into shopkeeper-friendly language
export const getFriendlyErrorMessage = (error, defaultMsg = 'Something went wrong. Please try again.') => {
  if (!error) return defaultMsg;
  if (error.response?.data?.message) {
    const rawMsg = error.response.data.message;
    // Map technical or database errors to shopkeeper-friendly language
    if (/CastError|ObjectId/i.test(rawMsg)) return 'The selected item or product could not be found.';
    if (/duplicate key|E11000/i.test(rawMsg)) return 'A record with this information already exists.';
    if (/MongoServerError|MongoError/i.test(rawMsg)) return 'Could not save this information. Please check your connection and try again.';
    if (/Validation failed/i.test(rawMsg)) return rawMsg;
    if (/Not enough historical data|insufficient/i.test(rawMsg)) return 'We need more sales history to provide reliable business recommendations.';
    if (/500|Internal Server Error/i.test(rawMsg)) return 'Something went wrong while loading your business data. Please try again.';
    return rawMsg;
  }
  if (error.message === 'Network Error' || !error.response) {
    return 'Could not connect to the store server. Please check your connection.';
  }
  if (error.response?.status === 500) {
    return 'Something went wrong while loading your business data. Please try again.';
  }
  return defaultMsg;
};

export default api;

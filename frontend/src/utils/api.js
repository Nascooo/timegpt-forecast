import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 90000, // 90s for TimeGPT forecasting
  headers: { "Content-Type": "application/json" },
});

// Response interceptor for error normalization
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.response?.data?.detail ||
      err.message ||
      "An unexpected error occurred";
    const code = err.response?.data?.code || "UNKNOWN_ERROR";
    return Promise.reject({ message, code, status: err.response?.status });
  }
);

export const forecastApi = {
  /**
   * Run forecasts for all three timeframes at once.
   * @param {string} ticker
   * @returns {Promise<ForecastAllResponse>}
   */
  forecastAll: (ticker) => api.post("/forecast/all", { ticker }),

  /**
   * Run forecast for a single timeframe.
   * @param {string} ticker
   * @param {'7d' | '30d' | '90d'} timeframe
   */
  forecast: (ticker, timeframe) => api.post("/forecast", { ticker, timeframe }),
};

export const assetsApi = {
  /** Detect asset type from ticker */
  detect: (ticker) => api.get(`/assets/detect?ticker=${encodeURIComponent(ticker)}`),

  /** Search assets by name or symbol */
  search: (q) => api.get(`/assets/search?q=${encodeURIComponent(q)}`),

  /** Validate a ticker symbol */
  validate: (ticker) => api.get(`/assets/validate?ticker=${encodeURIComponent(ticker)}`),

  /** Get popular assets */
  popular: () => api.get("/assets/popular"),

  /** Health check */
  health: () => api.get("/health"),
};

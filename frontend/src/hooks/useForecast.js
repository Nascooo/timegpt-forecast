import { useState, useCallback } from "react";
import { forecastApi } from "../utils/api.js";

/**
 * Custom hook for managing forecast state and API calls.
 */
export function useForecast() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [activeTimeframe, setActiveTimeframe] = useState("7d");

  const runForecast = useCallback(async (ticker) => {
    if (!ticker?.trim()) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await forecastApi.forecastAll(ticker.trim().toUpperCase());
      setData(result);
      setActiveTimeframe("7d");
    } catch (err) {
      setError(err.message || "Failed to generate forecast. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const clearForecast = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  // Get the active timeframe's forecast data
  const activeForecast = data?.forecasts?.[activeTimeframe] || null;

  return {
    loading,
    error,
    data,
    activeTimeframe,
    setActiveTimeframe,
    activeForecast,
    runForecast,
    clearForecast,
  };
}

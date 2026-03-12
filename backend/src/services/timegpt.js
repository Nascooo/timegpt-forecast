import axios from "axios";

const TIMEGPT_BASE_URL = "https://api.nixtla.io";

/**
 * TimeGPT API client for time series forecasting.
 * Uses the Nixtla REST API directly (no Python SDK required).
 */
class TimeGPTClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.client = axios.create({
      baseURL: TIMEGPT_BASE_URL,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      timeout: 60000, // 60s timeout for forecasting
    });
  }

  /**
   * Generate a forecast using TimeGPT.
   *
   * @param {Array<{ds: string, y: number}>} historicalData - Historical time series data
   * @param {number} horizon - Number of periods to forecast
   * @param {string} freq - Data frequency ('D' for daily)
   * @param {number[]} level - Confidence interval levels (e.g., [80, 90])
   * @returns {Promise<ForecastResult>}
   */
  async forecast(historicalData, horizon, freq = "D", level = [80, 90]) {
    if (!this.apiKey) {
      throw new Error("TIMEGPT_API_KEY is not configured. Please set it in your .env file.");
    }

    if (historicalData.length < 10) {
      throw new Error("Insufficient historical data. At least 10 data points are required.");
    }

    const payload = {
      model: "timegpt-1",
      freq,
      fh: horizon,
      y: {
        columns: ["ds", "y"],
        data: historicalData.map((row) => [row.ds, row.y]),
      },
      level,
      clean_ex_first: true,
      finetune_steps: 0,
    };

    try {
      const response = await this.client.post("/timegpt", payload);
      return this._parseResponse(response.data, historicalData, level);
    } catch (err) {
      if (err.response?.status === 401) {
        throw new Error("Invalid TimeGPT API key. Please check your TIMEGPT_API_KEY in the .env file.");
      }
      if (err.response?.status === 429) {
        throw new Error("TimeGPT rate limit exceeded. Please wait a moment and try again.");
      }
      if (err.response?.status === 402) {
        throw new Error("TimeGPT quota exceeded. Please check your subscription at dashboard.nixtla.io.");
      }
      const detail = err.response?.data?.detail || err.message;
      throw new Error(`TimeGPT API error: ${detail}`);
    }
  }

  /**
   * Parse the TimeGPT API response into a structured forecast result.
   */
  _parseResponse(data, historicalData, level) {
    const forecastData = data?.data;
    if (!forecastData) {
      throw new Error("Invalid response from TimeGPT API.");
    }

    const columns = forecastData.columns || [];
    const rows = forecastData.data || [];

    // Map column names to indices
    const colIndex = {};
    columns.forEach((col, i) => {
      colIndex[col] = i;
    });

    const dsIdx = colIndex["ds"] ?? 0;
    const yhatIdx = colIndex["TimeGPT"] ?? colIndex["y"] ?? 1;

    // Find confidence interval columns
    const loCol80 = columns.find((c) => c.includes("lo-80") || c.includes("TimeGPT-lo-80"));
    const hiCol80 = columns.find((c) => c.includes("hi-80") || c.includes("TimeGPT-hi-80"));
    const loCol90 = columns.find((c) => c.includes("lo-90") || c.includes("TimeGPT-lo-90"));
    const hiCol90 = columns.find((c) => c.includes("hi-90") || c.includes("TimeGPT-hi-90"));

    const forecasts = rows.map((row) => ({
      ds: row[dsIdx],
      yhat: parseFloat(row[yhatIdx]?.toFixed(4) || 0),
      lo80: loCol80 ? parseFloat(row[colIndex[loCol80]]?.toFixed(4) || 0) : null,
      hi80: hiCol80 ? parseFloat(row[colIndex[hiCol80]]?.toFixed(4) || 0) : null,
      lo90: loCol90 ? parseFloat(row[colIndex[loCol90]]?.toFixed(4) || 0) : null,
      hi90: hiCol90 ? parseFloat(row[colIndex[hiCol90]]?.toFixed(4) || 0) : null,
    }));

    // Calculate prediction direction and confidence
    const lastHistoricalPrice = historicalData[historicalData.length - 1]?.y || 0;
    const lastForecastPrice = forecasts[forecasts.length - 1]?.yhat || 0;
    const firstForecastPrice = forecasts[0]?.yhat || 0;

    const priceChange = lastForecastPrice - lastHistoricalPrice;
    const priceChangePercent = lastHistoricalPrice > 0 ? (priceChange / lastHistoricalPrice) * 100 : 0;
    const direction = priceChange >= 0 ? "RISE" : "FALL";

    // Estimate confidence based on interval width relative to price
    const avgInterval = forecasts.reduce((sum, f) => {
      const width = f.hi80 && f.lo80 ? f.hi80 - f.lo80 : 0;
      return sum + width;
    }, 0) / forecasts.length;

    const avgPrice = forecasts.reduce((sum, f) => sum + f.yhat, 0) / forecasts.length;
    const relativeWidth = avgPrice > 0 ? avgInterval / avgPrice : 1;

    // Confidence: tighter intervals = higher confidence (scale 50-95%)
    const confidence = Math.max(50, Math.min(95, Math.round((1 - Math.min(relativeWidth, 1)) * 45 + 50)));

    return {
      forecasts,
      summary: {
        direction,
        confidence,
        priceChange: parseFloat(priceChange.toFixed(4)),
        priceChangePercent: parseFloat(priceChangePercent.toFixed(2)),
        startPrice: parseFloat(lastHistoricalPrice.toFixed(4)),
        endPrice: parseFloat(lastForecastPrice.toFixed(4)),
        firstForecastPrice: parseFloat(firstForecastPrice.toFixed(4)),
      },
    };
  }
}

/**
 * Create a TimeGPT client instance using the environment variable.
 */
export function createTimeGPTClient() {
  const apiKey = process.env.TIMEGPT_API_KEY;
  if (!apiKey) {
    console.warn("[TimeGPT] WARNING: TIMEGPT_API_KEY is not set in environment variables.");
  }
  return new TimeGPTClient(apiKey);
}

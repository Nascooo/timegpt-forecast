import axios from "axios";
import yahooFinance from "yahoo-finance2";

/**
 * Fetch historical price data from Yahoo Finance (stocks and Saudi market).
 * Returns an array of { ds: ISO date string, y: closing price } objects.
 *
 * @param {string} ticker - Yahoo Finance ticker symbol (e.g., AAPL, 2222.SR)
 * @param {number} days - Number of historical days to fetch
 * @returns {Promise<Array<{ds: string, y: number}>>}
 */
export async function fetchYahooFinanceData(ticker, days = 365) {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const result = await yahooFinance.historical(ticker, {
      period1: startDate.toISOString().split("T")[0],
      period2: endDate.toISOString().split("T")[0],
      interval: "1d",
    });

    if (!result || result.length === 0) {
      throw new Error(`No data found for ticker: ${ticker}`);
    }

    // Format for TimeGPT: requires ds (date) and y (value) columns
    const formatted = result
      .filter((row) => row.close != null && !isNaN(row.close))
      .map((row) => ({
        ds: row.date.toISOString().split("T")[0],
        y: parseFloat(row.close.toFixed(4)),
      }))
      .sort((a, b) => new Date(a.ds) - new Date(b.ds));

    if (formatted.length < 10) {
      throw new Error(`Insufficient historical data for ${ticker}. Only ${formatted.length} data points found.`);
    }

    return formatted;
  } catch (err) {
    if (err.message.includes("No fundamentals data found")) {
      throw new Error(`Ticker "${ticker}" not found. Please check the symbol and try again.`);
    }
    throw err;
  }
}

/**
 * Fetch historical price data from CoinGecko for cryptocurrencies.
 * Returns an array of { ds: ISO date string, y: closing price } objects.
 *
 * @param {string} coinId - CoinGecko coin ID (e.g., bitcoin, ethereum)
 * @param {number} days - Number of historical days to fetch (max 365 for free tier)
 * @returns {Promise<Array<{ds: string, y: number}>>}
 */
export async function fetchCoinGeckoData(coinId, days = 365) {
  try {
    // CoinGecko free API - daily data
    const url = `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart`;
    const response = await axios.get(url, {
      params: {
        vs_currency: "usd",
        days: Math.min(days, 365),
        interval: "daily",
      },
      timeout: 15000,
      headers: {
        Accept: "application/json",
        "User-Agent": "TimeGPT-Forecaster/1.0",
      },
    });

    const prices = response.data?.prices;
    if (!prices || prices.length === 0) {
      throw new Error(`No price data found for coin: ${coinId}`);
    }

    // CoinGecko returns [timestamp_ms, price] pairs
    // Deduplicate by date (keep last price of each day)
    const dateMap = new Map();
    for (const [ts, price] of prices) {
      const date = new Date(ts).toISOString().split("T")[0];
      dateMap.set(date, parseFloat(price.toFixed(4)));
    }

    const formatted = Array.from(dateMap.entries())
      .map(([ds, y]) => ({ ds, y }))
      .sort((a, b) => new Date(a.ds) - new Date(b.ds));

    if (formatted.length < 10) {
      throw new Error(`Insufficient historical data for ${coinId}. Only ${formatted.length} data points found.`);
    }

    return formatted;
  } catch (err) {
    if (err.response?.status === 404) {
      throw new Error(`Cryptocurrency "${coinId}" not found on CoinGecko.`);
    }
    if (err.response?.status === 429) {
      throw new Error("CoinGecko rate limit exceeded. Please wait a moment and try again.");
    }
    throw err;
  }
}

/**
 * Get current price for a stock/crypto asset.
 *
 * @param {string} ticker - Asset ticker
 * @param {'stock' | 'saudi' | 'crypto'} type - Asset type
 * @param {string} coinGeckoId - CoinGecko ID (for crypto only)
 * @returns {Promise<{price: number, currency: string, change24h?: number}>}
 */
export async function fetchCurrentPrice(ticker, type, coinGeckoId) {
  if (type === "crypto") {
    const url = `https://api.coingecko.com/api/v3/simple/price`;
    const response = await axios.get(url, {
      params: {
        ids: coinGeckoId,
        vs_currencies: "usd",
        include_24hr_change: true,
      },
      timeout: 10000,
    });
    const data = response.data[coinGeckoId];
    return {
      price: data?.usd || 0,
      currency: "USD",
      change24h: data?.usd_24h_change || 0,
    };
  } else {
    const quote = await yahooFinance.quote(ticker);
    return {
      price: quote?.regularMarketPrice || 0,
      currency: quote?.currency || (type === "saudi" ? "SAR" : "USD"),
      change24h: quote?.regularMarketChangePercent || 0,
    };
  }
}

import { Router } from "express";
import { detectAssetType } from "../utils/assetDetector.js";
import { fetchYahooFinanceData, fetchCoinGeckoData, fetchCurrentPrice } from "../services/dataFetcher.js";
import { createTimeGPTClient } from "../services/timegpt.js";

export const forecastRouter = Router();

/**
 * POST /api/forecast
 * Body: { ticker: string, timeframe: '7d' | '30d' | '90d' }
 *
 * Fetches historical data, runs TimeGPT forecast, and returns structured results.
 */
forecastRouter.post("/", async (req, res, next) => {
  try {
    const { ticker, timeframe = "7d" } = req.body;

    if (!ticker || typeof ticker !== "string") {
      return res.status(400).json({ error: "ticker is required", code: "MISSING_TICKER" });
    }

    const cleanTicker = ticker.trim().toUpperCase();

    // Map timeframe to forecast horizon (days)
    const horizonMap = { "7d": 7, "30d": 30, "90d": 90 };
    const horizon = horizonMap[timeframe];
    if (!horizon) {
      return res.status(400).json({
        error: "Invalid timeframe. Use: 7d, 30d, or 90d",
        code: "INVALID_TIMEFRAME",
      });
    }

    // Detect asset type and data source
    const asset = detectAssetType(cleanTicker);
    console.log(`[Forecast] ${cleanTicker} → type: ${asset.type}, source: ${asset.source}, horizon: ${horizon} days`);

    // Fetch historical data (more history = better forecasts)
    const historicalDays = Math.max(365, horizon * 10);
    let historicalData;

    if (asset.type === "crypto") {
      historicalData = await fetchCoinGeckoData(asset.coinGeckoId, historicalDays);
    } else {
      historicalData = await fetchYahooFinanceData(asset.ticker, historicalDays);
    }

    console.log(`[Forecast] Fetched ${historicalData.length} historical data points`);

    // Fetch current price for display
    let currentPrice = null;
    try {
      currentPrice = await fetchCurrentPrice(asset.ticker, asset.type, asset.coinGeckoId);
    } catch (e) {
      console.warn("[Forecast] Could not fetch current price:", e.message);
    }

    // Run TimeGPT forecast
    const client = createTimeGPTClient();
    const result = await client.forecast(historicalData, horizon, "D", [80, 90]);

    // Return structured response
    res.json({
      success: true,
      asset: {
        ticker: cleanTicker,
        resolvedTicker: asset.ticker,
        type: asset.type,
        source: asset.source,
        displayName: asset.displayName,
        currentPrice,
      },
      timeframe,
      horizon,
      historical: historicalData.slice(-90), // Last 90 days for chart display
      forecast: result.forecasts,
      summary: result.summary,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/forecast/all
 * Body: { ticker: string }
 *
 * Runs forecasts for all three timeframes (7d, 30d, 90d) in parallel.
 */
forecastRouter.post("/all", async (req, res, next) => {
  try {
    const { ticker } = req.body;

    if (!ticker || typeof ticker !== "string") {
      return res.status(400).json({ error: "ticker is required", code: "MISSING_TICKER" });
    }

    const cleanTicker = ticker.trim().toUpperCase();
    const asset = detectAssetType(cleanTicker);

    console.log(`[Forecast/All] ${cleanTicker} → type: ${asset.type}, source: ${asset.source}`);

    // Fetch historical data once (reuse for all timeframes)
    const historicalDays = 365;
    let historicalData;

    if (asset.type === "crypto") {
      historicalData = await fetchCoinGeckoData(asset.coinGeckoId, historicalDays);
    } else {
      historicalData = await fetchYahooFinanceData(asset.ticker, historicalDays);
    }

    console.log(`[Forecast/All] Fetched ${historicalData.length} historical data points`);

    // Fetch current price
    let currentPrice = null;
    try {
      currentPrice = await fetchCurrentPrice(asset.ticker, asset.type, asset.coinGeckoId);
    } catch (e) {
      console.warn("[Forecast/All] Could not fetch current price:", e.message);
    }

    // Run all three forecasts in parallel
    const client = createTimeGPTClient();
    const [forecast7d, forecast30d, forecast90d] = await Promise.all([
      client.forecast(historicalData, 7, "D", [80, 90]),
      client.forecast(historicalData, 30, "D", [80, 90]),
      client.forecast(historicalData, 90, "D", [80, 90]),
    ]);

    res.json({
      success: true,
      asset: {
        ticker: cleanTicker,
        resolvedTicker: asset.ticker,
        type: asset.type,
        source: asset.source,
        displayName: asset.displayName,
        currentPrice,
      },
      historical: historicalData.slice(-90),
      forecasts: {
        "7d": { horizon: 7, ...forecast7d },
        "30d": { horizon: 30, ...forecast30d },
        "90d": { horizon: 90, ...forecast90d },
      },
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

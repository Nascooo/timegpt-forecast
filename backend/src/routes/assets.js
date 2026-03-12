import { Router } from "express";
import yahooFinance from "yahoo-finance2";
import { detectAssetType, getAssetTypeLabel } from "../utils/assetDetector.js";

export const assetsRouter = Router();

/**
 * GET /api/assets/detect?ticker=AAPL
 * Detects the asset type and returns metadata without fetching data.
 */
assetsRouter.get("/detect", async (req, res, next) => {
  try {
    const { ticker } = req.query;
    if (!ticker) {
      return res.status(400).json({ error: "ticker query param is required" });
    }

    const asset = detectAssetType(ticker.trim());
    res.json({
      ...asset,
      typeLabel: getAssetTypeLabel(asset.type),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/assets/search?q=apple
 * Search for assets by name or ticker using Yahoo Finance autocomplete.
 */
assetsRouter.get("/search", async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 1) {
      return res.status(400).json({ error: "q query param is required" });
    }

    const results = await yahooFinance.search(q.trim(), {
      newsCount: 0,
      quotesCount: 8,
    });

    const quotes = (results?.quotes || [])
      .filter((r) => r.symbol && r.quoteType !== "FUTURE")
      .map((r) => {
        const asset = detectAssetType(r.symbol);
        return {
          symbol: r.symbol,
          shortname: r.shortname || r.longname || r.symbol,
          exchange: r.exchange,
          type: asset.type,
          typeLabel: getAssetTypeLabel(asset.type),
        };
      });

    res.json({ quotes });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/assets/validate?ticker=AAPL
 * Validates that a ticker exists and has data available.
 */
assetsRouter.get("/validate", async (req, res, next) => {
  try {
    const { ticker } = req.query;
    if (!ticker) {
      return res.status(400).json({ error: "ticker query param is required" });
    }

    const asset = detectAssetType(ticker.trim());

    if (asset.type === "crypto") {
      // Validate crypto via CoinGecko
      const { default: axios } = await import("axios");
      const response = await axios.get(
        `https://api.coingecko.com/api/v3/coins/${asset.coinGeckoId}`,
        {
          params: { localization: false, tickers: false, market_data: false },
          timeout: 10000,
        }
      );
      return res.json({
        valid: true,
        ticker: ticker.trim().toUpperCase(),
        name: response.data?.name || ticker,
        type: asset.type,
        typeLabel: getAssetTypeLabel(asset.type),
        source: asset.source,
      });
    } else {
      // Validate stock via Yahoo Finance
      const quote = await yahooFinance.quote(asset.ticker);
      return res.json({
        valid: true,
        ticker: asset.ticker,
        name: quote?.longName || quote?.shortName || asset.ticker,
        type: asset.type,
        typeLabel: getAssetTypeLabel(asset.type),
        source: asset.source,
        currency: quote?.currency,
        currentPrice: quote?.regularMarketPrice,
      });
    }
  } catch (err) {
    if (err.response?.status === 404 || err.message?.includes("not found")) {
      return res.status(404).json({
        valid: false,
        error: `Ticker "${req.query.ticker}" not found. Please check the symbol.`,
        code: "TICKER_NOT_FOUND",
      });
    }
    next(err);
  }
});

/**
 * GET /api/assets/popular
 * Returns a list of popular assets to display as quick-select options.
 */
assetsRouter.get("/popular", (_req, res) => {
  res.json({
    crypto: [
      { ticker: "BTC", name: "Bitcoin", type: "crypto" },
      { ticker: "ETH", name: "Ethereum", type: "crypto" },
      { ticker: "BNB", name: "BNB", type: "crypto" },
      { ticker: "SOL", name: "Solana", type: "crypto" },
      { ticker: "XRP", name: "XRP", type: "crypto" },
    ],
    stocks: [
      { ticker: "AAPL", name: "Apple Inc.", type: "stock" },
      { ticker: "MSFT", name: "Microsoft", type: "stock" },
      { ticker: "GOOGL", name: "Alphabet (Google)", type: "stock" },
      { ticker: "AMZN", name: "Amazon", type: "stock" },
      { ticker: "TSLA", name: "Tesla", type: "stock" },
      { ticker: "NVDA", name: "NVIDIA", type: "stock" },
    ],
    saudi: [
      { ticker: "2222.SR", name: "Saudi Aramco", type: "saudi" },
      { ticker: "1180.SR", name: "Al Rajhi Bank", type: "saudi" },
      { ticker: "2010.SR", name: "SABIC", type: "saudi" },
      { ticker: "4030.SR", name: "Saudi Telecom (STC)", type: "saudi" },
      { ticker: "2001.SR", name: "ACWA Power", type: "saudi" },
      { ticker: "4321.SR", name: "Jarir Bookstore", type: "saudi" },
    ],
  });
});

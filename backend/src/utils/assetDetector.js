/**
 * Detects the asset type based on the ticker symbol.
 * Routes to the appropriate data source: CoinGecko for crypto,
 * Yahoo Finance for US stocks, and Yahoo Finance with .SR suffix for Saudi market.
 */

// Known crypto symbols mapped to CoinGecko IDs
const CRYPTO_MAP = {
  BTC: "bitcoin",
  BITCOIN: "bitcoin",
  ETH: "ethereum",
  ETHEREUM: "ethereum",
  BNB: "binancecoin",
  SOL: "solana",
  ADA: "cardano",
  XRP: "ripple",
  DOGE: "dogecoin",
  DOT: "polkadot",
  MATIC: "matic-network",
  AVAX: "avalanche-2",
  LINK: "chainlink",
  LTC: "litecoin",
  UNI: "uniswap",
  ATOM: "cosmos",
  NEAR: "near",
  ALGO: "algorand",
  FTM: "fantom",
  SAND: "the-sandbox",
  MANA: "decentraland",
  SHIB: "shiba-inu",
  TRX: "tron",
  XLM: "stellar",
  VET: "vechain",
};

// Saudi market suffixes
const SAUDI_SUFFIXES = [".SR", ".SAU"];

// Well-known Saudi stock tickers (Tadawul)
const SAUDI_TICKERS = new Set([
  "2222", // Saudi Aramco
  "1180", // Al Rajhi Bank
  "2010", // SABIC
  "1120", // Al Rajhi
  "2380", // Petro Rabigh
  "4030", // Saudi Telecom
  "2050", // SABIC Agri-Nutrients
  "1010", // Riyad Bank
  "1060", // Al Bilad Bank
  "1020", // Bank AlJazira
  "1030", // Saudi Investment Bank
  "1040", // Saudi Hollandi Bank
  "1050", // Banque Saudi Fransi
  "1080", // Arab National Bank
  "1090", // Saudi British Bank
  "1100", // Alinma Bank
  "1110", // Saudi National Bank
  "1140", // Al Rajhi Takaful
  "1150", // Alinma Tokio Marine
  "1160", // Saudi Re
  "2001", // ACWA Power
  "4200", // Saudi Kayan
  "4160", // Yanbu National Petrochemical
  "2060", // Saudi Arabian Fertilizers
  "2170", // Almarai
  "4190", // Saudi Cement
  "4300", // Maaden
  "4001", // Saudi Aramco Base Oil
  "8010", // Saudi Telecom
  "7010", // STC Pay
  "4321", // Jarir Bookstore
  "4190", // Saudi Cement
  "2350", // Saudi Kayan
]);

/**
 * Detect asset type from ticker symbol.
 * @param {string} ticker - The asset ticker symbol
 * @returns {{ type: 'crypto' | 'stock' | 'saudi', ticker: string, coinGeckoId?: string }}
 */
export function detectAssetType(ticker) {
  const upper = ticker.toUpperCase().trim();

  // Check if it's a crypto
  if (CRYPTO_MAP[upper]) {
    return {
      type: "crypto",
      ticker: upper,
      coinGeckoId: CRYPTO_MAP[upper],
      displayName: upper,
      source: "CoinGecko",
    };
  }

  // Check if it already has Saudi suffix
  if (SAUDI_SUFFIXES.some((s) => upper.endsWith(s))) {
    return {
      type: "saudi",
      ticker: upper.endsWith(".SR") ? upper : `${upper}.SR`,
      displayName: upper,
      source: "Yahoo Finance (Tadawul)",
    };
  }

  // Check if it's a pure numeric Saudi ticker
  if (/^\d{4}$/.test(upper) && SAUDI_TICKERS.has(upper)) {
    return {
      type: "saudi",
      ticker: `${upper}.SR`,
      displayName: upper,
      source: "Yahoo Finance (Tadawul)",
    };
  }

  // Check if it looks like a Saudi ticker with .SR appended
  if (/^\d{4}$/.test(upper)) {
    return {
      type: "saudi",
      ticker: `${upper}.SR`,
      displayName: upper,
      source: "Yahoo Finance (Tadawul)",
    };
  }

  // Default to US stock
  return {
    type: "stock",
    ticker: upper,
    displayName: upper,
    source: "Yahoo Finance",
  };
}

/**
 * Get a human-readable label for the asset type.
 */
export function getAssetTypeLabel(type) {
  const labels = {
    crypto: "Cryptocurrency",
    stock: "Stock",
    saudi: "Saudi Market (Tadawul)",
  };
  return labels[type] || "Unknown";
}

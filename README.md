# TimeGPT Stock & Crypto Forecaster

A full-stack JavaScript application that uses the **TimeGPT AI model** to forecast price movements for stocks, cryptocurrencies, and Saudi market assets.

---

## Features

- **AI-Powered Forecasting** — Uses Nixtla's TimeGPT foundation model for time series prediction
- **Multiple Asset Types** — US stocks, cryptocurrencies (via CoinGecko), and Saudi market (Tadawul)
- **Three Forecast Horizons** — 7 days, 30 days, and 3 months
- **Confidence Intervals** — 80% and 90% prediction bands
- **Rise/Fall Predictions** — Clear directional signals with confidence percentages
- **Interactive Charts** — Historical price + forecast overlay with Recharts
- **Cyberpunk UI** — Neon pink/cyan aesthetic with HUD-style elements

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Recharts |
| Backend | Node.js, Express 4 |
| AI Forecasting | TimeGPT (Nixtla REST API) |
| Stock Data | Yahoo Finance (yahoo-finance2) |
| Crypto Data | CoinGecko Public API |
| Styling | Custom CSS (cyberpunk theme) |

---

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- A TimeGPT API key from [https://dashboard.nixtla.io](https://dashboard.nixtla.io)

### 1. Clone and install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and set your TimeGPT API key:

```env
TIMEGPT_API_KEY=your_actual_timegpt_api_key_here
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### 3. Run the application

Open two terminal windows:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Usage

1. Enter a ticker symbol in the search box, or click a quick-select button
2. Click **FORECAST** to run the AI analysis
3. View rise/fall predictions for all three timeframes simultaneously
4. Switch between timeframes to see different chart views
5. Scroll down to see the detailed forecast data table

### Supported Ticker Formats

| Asset Type | Examples |
|-----------|---------|
| Cryptocurrency | `BTC`, `ETH`, `SOL`, `BNB`, `XRP` |
| US Stocks | `AAPL`, `MSFT`, `TSLA`, `NVDA`, `GOOGL` |
| Saudi Market | `2222.SR` (Aramco), `1180.SR` (Al Rajhi), `2010.SR` (SABIC) |
| Saudi (shorthand) | `2222`, `1180`, `2010` (auto-appends `.SR`) |

---

## API Reference

### POST `/api/forecast/all`

Run forecasts for all three timeframes at once.

**Request:**
```json
{ "ticker": "BTC" }
```

**Response:**
```json
{
  "success": true,
  "asset": {
    "ticker": "BTC",
    "type": "crypto",
    "source": "CoinGecko",
    "currentPrice": { "price": 65000, "currency": "USD", "change24h": 2.5 }
  },
  "historical": [{ "ds": "2024-01-01", "y": 42000 }, ...],
  "forecasts": {
    "7d": {
      "forecasts": [{ "ds": "2025-01-01", "yhat": 66000, "lo80": 62000, "hi80": 70000 }, ...],
      "summary": {
        "direction": "RISE",
        "confidence": 78,
        "priceChangePercent": 1.54,
        "startPrice": 65000,
        "endPrice": 66000
      }
    },
    "30d": { ... },
    "90d": { ... }
  },
  "generatedAt": "2025-01-01T12:00:00.000Z"
}
```

### POST `/api/forecast`

Run a forecast for a single timeframe.

**Request:**
```json
{ "ticker": "AAPL", "timeframe": "30d" }
```

### GET `/api/assets/popular`

Returns a list of popular assets organized by category.

### GET `/api/assets/validate?ticker=AAPL`

Validates a ticker symbol and returns asset metadata.

---

## Project Structure

```
timegpt-forecaster/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express server entry point
│   │   ├── routes/
│   │   │   ├── forecast.js       # Forecast API endpoints
│   │   │   └── assets.js         # Asset search/validation endpoints
│   │   ├── services/
│   │   │   ├── timegpt.js        # TimeGPT API client
│   │   │   └── dataFetcher.js    # Yahoo Finance + CoinGecko data fetching
│   │   └── utils/
│   │       └── assetDetector.js  # Asset type detection logic
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.jsx               # Main application component
    │   ├── main.jsx              # React entry point
    │   ├── components/
    │   │   ├── Header.jsx        # App header with status indicators
    │   │   ├── SearchForm.jsx    # Asset search with quick-select
    │   │   ├── AssetHeader.jsx   # Asset info display
    │   │   ├── PredictionCard.jsx # Rise/Fall prediction card
    │   │   ├── PriceChart.jsx    # Recharts price chart
    │   │   ├── ForecastTable.jsx # Detailed forecast data table
    │   │   ├── LoadingState.jsx  # Animated loading indicator
    │   │   └── ErrorState.jsx    # Error display component
    │   ├── hooks/
    │   │   └── useForecast.js    # Forecast state management hook
    │   ├── utils/
    │   │   └── api.js            # Axios API client
    │   └── styles/
    │       └── globals.css       # Cyberpunk theme CSS
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Getting Your TimeGPT API Key

1. Visit [https://dashboard.nixtla.io](https://dashboard.nixtla.io)
2. Create a free account
3. Navigate to **API Keys** in the dashboard
4. Copy your API key (format: `nixak-xxxxxxxxxxxxxxxxxxxx`)
5. Paste it into `backend/.env` as `TIMEGPT_API_KEY`

---

## Disclaimer

This application is for **developer and educational use only**. Forecasts generated by TimeGPT are based on historical price patterns and do not constitute financial advice. Always conduct your own research before making investment decisions.

# TimeGPT Forecaster — Backend

Express.js REST API that integrates TimeGPT for time series forecasting of stocks and cryptocurrencies.

## Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your TIMEGPT_API_KEY
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check and API key status |
| POST | `/api/forecast` | Forecast for a single timeframe |
| POST | `/api/forecast/all` | Forecast for all three timeframes at once |
| GET | `/api/assets/detect?ticker=BTC` | Detect asset type |
| GET | `/api/assets/search?q=apple` | Search assets by name |
| GET | `/api/assets/validate?ticker=AAPL` | Validate a ticker symbol |
| GET | `/api/assets/popular` | Get popular assets list |

## Forecast Request Example

```json
POST /api/forecast/all
{
  "ticker": "BTC"
}
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `TIMEGPT_API_KEY` | Your TimeGPT API key from https://dashboard.nixtla.io |
| `PORT` | Server port (default: 3001) |
| `FRONTEND_URL` | Frontend URL for CORS (default: http://localhost:5173) |

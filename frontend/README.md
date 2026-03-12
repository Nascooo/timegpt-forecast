# TimeGPT Forecaster — Frontend

React + Vite frontend with cyberpunk aesthetic for the TimeGPT forecasting application.

## Setup

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file in the `frontend/` directory if you need to override the API URL:

```
VITE_API_URL=http://localhost:3001/api
```

By default, the Vite dev server proxies `/api` requests to `http://localhost:3001`, so no `.env` file is needed for local development.

## Features

- Cyberpunk neon design (pink + cyan on deep black)
- Asset search with quick-select for popular crypto, stocks, and Saudi market
- Three forecast timeframes: 7 days, 30 days, 3 months
- Interactive Recharts price chart with confidence intervals
- Rise/Fall prediction cards with confidence percentages
- Detailed forecast data table
- Responsive design

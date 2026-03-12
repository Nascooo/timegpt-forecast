#!/bin/bash
# TimeGPT Forecaster — Quick Start Script

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║   TimeGPT Stock & Crypto Forecaster      ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Check if .env exists
if [ ! -f "backend/.env" ]; then
  echo "⚠️  No .env file found. Creating from template..."
  cp backend/.env.example backend/.env
  echo "✅ Created backend/.env — please add your TIMEGPT_API_KEY!"
  echo ""
fi

# Check for API key
if grep -q "your_timegpt_api_key_here" backend/.env; then
  echo "❌ ERROR: Please set your TIMEGPT_API_KEY in backend/.env"
  echo "   Get your key at: https://dashboard.nixtla.io"
  echo ""
  exit 1
fi

# Install dependencies if needed
if [ ! -d "backend/node_modules" ]; then
  echo "📦 Installing backend dependencies..."
  cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  cd frontend && npm install && cd ..
fi

echo "🚀 Starting backend on http://localhost:3001"
echo "🌐 Starting frontend on http://localhost:5173"
echo ""
echo "Open http://localhost:5173 in your browser"
echo "Press Ctrl+C to stop"
echo ""

# Start both servers
(cd backend && npm run dev) &
(cd frontend && npm run dev) &

wait

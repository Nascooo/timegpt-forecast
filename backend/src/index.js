import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { forecastRouter } from "./routes/forecast.js";
import { assetsRouter } from "./routes/assets.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api/forecast", forecastRouter);
app.use("/api/assets", assetsRouter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "online",
    timestamp: new Date().toISOString(),
    timegpt: process.env.TIMEGPT_API_KEY ? "configured" : "missing",
  });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[Error]", err.message);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    code: err.code || "INTERNAL_ERROR",
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 TimeGPT Forecaster Backend running on http://localhost:${PORT}`);
  console.log(`   TimeGPT API Key: ${process.env.TIMEGPT_API_KEY ? "✅ Configured" : "❌ Missing"}`);
  console.log(`   Environment: ${process.env.NODE_ENV || "development"}\n`);
});

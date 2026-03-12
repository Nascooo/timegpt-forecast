import React, { useState } from "react";
import Header from "./components/Header.jsx";
import SearchForm from "./components/SearchForm.jsx";
import PredictionCard from "./components/PredictionCard.jsx";
import PriceChart from "./components/PriceChart.jsx";
import ForecastTable from "./components/ForecastTable.jsx";
import AssetHeader from "./components/AssetHeader.jsx";
import LoadingState from "./components/LoadingState.jsx";
import ErrorState from "./components/ErrorState.jsx";
import { useForecast } from "./hooks/useForecast.js";

const TIMEFRAMES = [
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "90d", label: "3 Months" },
];

export default function App() {
  const { loading, error, data, activeTimeframe, setActiveTimeframe, activeForecast, runForecast, clearForecast } =
    useForecast();
  const [lastTicker, setLastTicker] = useState("");

  const handleForecast = (ticker) => {
    setLastTicker(ticker);
    runForecast(ticker);
  };

  const currency = data?.asset?.currentPrice?.currency || "USD";

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
      <Header />

      <main style={{ padding: "2rem 0 4rem" }}>
        <div className="container">
          {/* Hero section */}
          {!data && !loading && !error && (
            <div style={{ textAlign: "center", marginBottom: "3rem", paddingTop: "1rem" }}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  color: "var(--neon-cyan)",
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  marginBottom: "1rem",
                  opacity: 0.8,
                }}
              >
                ◈ Powered by TimeGPT Foundation Model ◈
              </div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.8rem, 5vw, 3.2rem)",
                  fontWeight: 900,
                  letterSpacing: "0.05em",
                  lineHeight: 1.1,
                  marginBottom: "1rem",
                }}
              >
                <span style={{ color: "var(--neon-pink)", textShadow: "var(--glow-pink)" }}>AI-POWERED</span>
                <br />
                <span style={{ color: "var(--text-primary)" }}>MARKET FORECASTING</span>
              </h1>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "1.05rem",
                  color: "var(--text-secondary)",
                  maxWidth: 560,
                  margin: "0 auto 2.5rem",
                  lineHeight: 1.7,
                }}
              >
                Enter any stock ticker, cryptocurrency, or Saudi market asset to generate AI-powered price forecasts
                for 7 days, 30 days, and 3 months ahead.
              </p>

              {/* Feature pills */}
              <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "3rem" }}>
                {[
                  { icon: "₿", label: "Crypto", color: "var(--neon-cyan)" },
                  { icon: "📈", label: "US Stocks", color: "var(--neon-pink)" },
                  { icon: "🇸🇦", label: "Saudi Market", color: "var(--neon-green)" },
                  { icon: "🤖", label: "TimeGPT AI", color: "var(--neon-purple)" },
                ].map((f) => (
                  <div
                    key={f.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.4rem 0.9rem",
                      border: `1px solid ${f.color}30`,
                      borderRadius: 4,
                      background: `${f.color}08`,
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      color: f.color,
                      letterSpacing: "0.08em",
                    }}
                  >
                    <span>{f.icon}</span>
                    <span>{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search form */}
          <SearchForm onSubmit={handleForecast} loading={loading} />

          {/* Loading state */}
          {loading && <LoadingState ticker={lastTicker} />}

          {/* Error state */}
          {error && !loading && (
            <ErrorState error={error} onRetry={() => lastTicker && handleForecast(lastTicker)} />
          )}

          {/* Results */}
          {data && !loading && (
            <div className="animate-slide-up">
              {/* Asset header */}
              <AssetHeader asset={data.asset} generatedAt={data.generatedAt} />

              {/* Timeframe selector */}
              <div style={{ marginBottom: "1.5rem" }}>
                <div className="tab-group">
                  {TIMEFRAMES.map((tf) => {
                    const summary = data.forecasts?.[tf.key]?.summary;
                    const isRise = summary?.direction === "RISE";
                    return (
                      <button
                        key={tf.key}
                        className={`tab-btn ${activeTimeframe === tf.key ? "active" : ""}`}
                        onClick={() => setActiveTimeframe(tf.key)}
                      >
                        {tf.label}
                        {summary && (
                          <span
                            style={{
                              marginLeft: "0.4rem",
                              fontSize: "0.6rem",
                              color:
                                activeTimeframe === tf.key
                                  ? "rgba(255,255,255,0.8)"
                                  : isRise
                                  ? "var(--neon-green)"
                                  : "#ff3232",
                            }}
                          >
                            {isRise ? "▲" : "▼"} {Math.abs(summary.priceChangePercent).toFixed(1)}%
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Prediction cards — all three timeframes */}
              <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
                {TIMEFRAMES.map((tf) => (
                  <PredictionCard
                    key={tf.key}
                    timeframe={tf.key}
                    summary={data.forecasts?.[tf.key]?.summary}
                    currency={currency}
                  />
                ))}
              </div>

              {/* Price chart */}
              {activeForecast && (
                <PriceChart
                  historical={data.historical}
                  forecast={activeForecast}
                  timeframe={activeTimeframe}
                  asset={data.asset}
                />
              )}

              {/* Forecast data table */}
              {activeForecast && (
                <ForecastTable forecasts={activeForecast.forecasts} currency={currency} />
              )}

              {/* Disclaimer */}
              <div
                style={{
                  background: "rgba(255, 230, 0, 0.04)",
                  border: "1px solid rgba(255, 230, 0, 0.15)",
                  borderRadius: 4,
                  padding: "1rem 1.25rem",
                  display: "flex",
                  gap: "0.75rem",
                  alignItems: "flex-start",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--neon-yellow)"
                  strokeWidth="2"
                  style={{ flexShrink: 0, marginTop: "0.1rem" }}
                >
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    color: "rgba(255, 230, 0, 0.7)",
                    lineHeight: 1.6,
                    letterSpacing: "0.03em",
                  }}
                >
                  <strong>Disclaimer:</strong> These forecasts are generated by the TimeGPT AI model for informational
                  purposes only. They do not constitute financial advice. Past performance does not guarantee future
                  results. Always conduct your own research before making investment decisions.
                </div>
              </div>

              {/* New forecast button */}
              <div style={{ textAlign: "center", marginTop: "2rem" }}>
                <button className="btn btn-ghost" onClick={clearForecast}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="1 4 1 10 7 10" />
                    <path d="M3.51 15a9 9 0 1 0 .49-3.5" />
                  </svg>
                  New Forecast
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--border-dim)",
          padding: "1.5rem 0",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.65rem",
            color: "var(--text-muted)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          TimeGPT Forecaster ◈ Powered by{" "}
          <a
            href="https://nixtla.io"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--neon-cyan)", textDecoration: "none" }}
          >
            Nixtla TimeGPT
          </a>{" "}
          ◈ For Developer Use Only
        </div>
      </footer>
    </div>
  );
}

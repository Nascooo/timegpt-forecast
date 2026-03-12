import React, { useState } from "react";

const POPULAR = {
  crypto: ["BTC", "ETH", "BNB", "SOL", "XRP"],
  stocks: ["AAPL", "MSFT", "GOOGL", "TSLA", "NVDA"],
  saudi: ["2222.SR", "1180.SR", "2010.SR", "4030.SR", "2001.SR"],
};

const POPULAR_LABELS = {
  "2222.SR": "Aramco",
  "1180.SR": "Al Rajhi",
  "2010.SR": "SABIC",
  "4030.SR": "STC",
  "2001.SR": "ACWA",
};

export default function SearchForm({ onSubmit, loading }) {
  const [ticker, setTicker] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (ticker.trim()) onSubmit(ticker.trim());
  };

  const handleQuickSelect = (symbol) => {
    setTicker(symbol);
    onSubmit(symbol);
  };

  return (
    <div className="cyber-card hud-frame animate-slide-up" style={{ marginBottom: "2rem" }}>
      {/* Section header */}
      <div className="tech-line" style={{ marginBottom: "1.25rem" }}>
        ASSET SELECTION
      </div>

      {/* Search input */}
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <div style={{ flex: 1, position: "relative" }}>
          <input
            className="cyber-input"
            type="text"
            placeholder="Enter ticker symbol... (BTC, AAPL, 2222.SR)"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
            disabled={loading}
            style={{ paddingLeft: "2.75rem", fontSize: "1.05rem", letterSpacing: "0.05em" }}
          />
          <svg
            style={{
              position: "absolute",
              left: "0.85rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--neon-cyan)",
              opacity: 0.6,
            }}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </div>
        <button className="btn btn-primary btn-lg" type="submit" disabled={loading || !ticker.trim()}>
          {loading ? (
            <>
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              ANALYZING
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              FORECAST
            </>
          )}
        </button>
      </form>

      {/* Quick select */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <QuickGroup
          label="Crypto"
          symbols={POPULAR.crypto}
          badgeClass="badge-crypto"
          onSelect={handleQuickSelect}
          disabled={loading}
        />
        <QuickGroup
          label="Stocks"
          symbols={POPULAR.stocks}
          badgeClass="badge-stock"
          onSelect={handleQuickSelect}
          disabled={loading}
        />
        <QuickGroup
          label="Saudi Market"
          symbols={POPULAR.saudi}
          badgeClass="badge-saudi"
          onSelect={handleQuickSelect}
          disabled={loading}
          labels={POPULAR_LABELS}
        />
      </div>
    </div>
  );
}

function QuickGroup({ label, symbols, badgeClass, onSelect, disabled, labels = {} }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.65rem",
          color: "var(--text-muted)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          minWidth: "70px",
        }}
      >
        {label}
      </span>
      {symbols.map((sym) => (
        <button
          key={sym}
          className={`badge ${badgeClass}`}
          onClick={() => onSelect(sym)}
          disabled={disabled}
          style={{
            cursor: disabled ? "not-allowed" : "pointer",
            transition: "all 0.15s ease",
            background: "transparent",
          }}
          onMouseEnter={(e) => {
            if (!disabled) e.currentTarget.style.opacity = "0.7";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "1";
          }}
        >
          {labels[sym] ? `${labels[sym]} (${sym})` : sym}
        </button>
      ))}
    </div>
  );
}

import React from "react";

const TIMEFRAME_LABELS = {
  "7d": "7 Days",
  "30d": "30 Days",
  "90d": "3 Months",
};

export default function PredictionCard({ timeframe, summary, currency = "USD" }) {
  if (!summary) return null;

  const isRise = summary.direction === "RISE";
  const directionColor = isRise ? "var(--neon-green)" : "#ff3232";
  const directionGlow = isRise ? "var(--glow-green)" : "var(--glow-red)";
  const directionBg = isRise ? "rgba(0, 255, 136, 0.06)" : "rgba(255, 50, 50, 0.06)";
  const directionBorder = isRise ? "rgba(0, 255, 136, 0.25)" : "rgba(255, 50, 50, 0.25)";

  const formatPrice = (p) => {
    if (p >= 1000) return p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (p >= 1) return p.toFixed(4);
    return p.toFixed(6);
  };

  return (
    <div
      className="cyber-card hud-frame"
      style={{
        background: directionBg,
        borderColor: directionBorder,
        transition: "all 0.3s ease",
      }}
    >
      {/* Timeframe label */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.65rem",
          color: "var(--text-muted)",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          marginBottom: "0.75rem",
        }}
      >
        {TIMEFRAME_LABELS[timeframe]} Forecast
      </div>

      {/* Direction indicator */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 4,
            border: `2px solid ${directionColor}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: directionGlow,
            background: `${directionColor}10`,
          }}
        >
          {isRise ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={directionColor} strokeWidth="2.5">
              <polyline points="18 15 12 9 6 15" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={directionColor} strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          )}
        </div>
        <div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.4rem",
              fontWeight: 700,
              color: directionColor,
              textShadow: directionGlow,
              letterSpacing: "0.05em",
            }}
          >
            {summary.direction}
          </div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              color: directionColor,
              opacity: 0.8,
            }}
          >
            {summary.priceChangePercent >= 0 ? "+" : ""}
            {summary.priceChangePercent.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Price details */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <PriceStat label="Current" value={formatPrice(summary.startPrice)} currency={currency} />
        <PriceStat
          label="Target"
          value={formatPrice(summary.endPrice)}
          currency={currency}
          highlight={directionColor}
        />
      </div>

      {/* Confidence bar */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.4rem",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.65rem",
              color: "var(--text-muted)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Confidence
          </span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "0.8rem",
              fontWeight: 700,
              color: directionColor,
            }}
          >
            {summary.confidence}%
          </span>
        </div>
        <div className="progress-bar">
          <div
            className={`progress-fill ${isRise ? "progress-fill-green" : ""}`}
            style={{
              width: `${summary.confidence}%`,
              background: isRise
                ? "linear-gradient(90deg, var(--neon-green), #80ffbb)"
                : "linear-gradient(90deg, #ff3232, #ff8080)",
              boxShadow: isRise ? "0 0 8px rgba(0, 255, 136, 0.6)" : "0 0 8px rgba(255, 50, 50, 0.6)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function PriceStat({ label, value, currency, highlight }) {
  return (
    <div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.6rem",
          color: "var(--text-muted)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          marginBottom: "0.2rem",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.9rem",
          fontWeight: 600,
          color: highlight || "var(--text-primary)",
          letterSpacing: "0.03em",
        }}
      >
        {value}
        <span style={{ fontSize: "0.65rem", marginLeft: "0.25rem", opacity: 0.6 }}>{currency}</span>
      </div>
    </div>
  );
}

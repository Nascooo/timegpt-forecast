import React from "react";

const TYPE_CONFIG = {
  crypto: { label: "Cryptocurrency", badgeClass: "badge-crypto", color: "var(--neon-cyan)" },
  stock: { label: "Stock", badgeClass: "badge-stock", color: "var(--neon-pink)" },
  saudi: { label: "Saudi Market", badgeClass: "badge-saudi", color: "var(--neon-green)" },
};

export default function AssetHeader({ asset, generatedAt }) {
  if (!asset) return null;

  const config = TYPE_CONFIG[asset.type] || TYPE_CONFIG.stock;
  const price = asset.currentPrice;

  const formatPrice = (p) => {
    if (!p) return "—";
    if (p >= 1000) return p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (p >= 1) return p.toFixed(4);
    return p.toFixed(6);
  };

  const change = price?.change24h;
  const isPositive = change >= 0;

  return (
    <div
      className="cyber-card animate-slide-up"
      style={{
        marginBottom: "1.5rem",
        borderColor: `${config.color}30`,
        background: `${config.color}05`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        {/* Left: ticker and name */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: 52,
              height: 52,
              border: `2px solid ${config.color}`,
              borderRadius: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 0 15px ${config.color}40`,
              background: `${config.color}10`,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "0.7rem",
                fontWeight: 700,
                color: config.color,
                letterSpacing: "0.05em",
              }}
            >
              {asset.ticker.slice(0, 4)}
            </span>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.25rem" }}>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.2rem",
                  fontWeight: 700,
                  color: config.color,
                  textShadow: `0 0 15px ${config.color}60`,
                  letterSpacing: "0.08em",
                }}
              >
                {asset.ticker}
              </span>
              <span className={`badge ${config.badgeClass}`}>{config.label}</span>
            </div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.65rem",
                color: "var(--text-muted)",
                letterSpacing: "0.08em",
              }}
            >
              Source: {asset.source}
            </div>
          </div>
        </div>

        {/* Right: current price */}
        <div style={{ textAlign: "right" }}>
          {price?.price ? (
            <>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "1.4rem",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  letterSpacing: "0.03em",
                }}
              >
                {formatPrice(price.price)}{" "}
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{price.currency}</span>
              </div>
              {change != null && (
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.8rem",
                    color: isPositive ? "var(--neon-green)" : "#ff3232",
                    textShadow: isPositive ? "var(--glow-green)" : "var(--glow-red)",
                  }}
                >
                  {isPositive ? "▲" : "▼"} {Math.abs(change).toFixed(2)}% (24h)
                </div>
              )}
            </>
          ) : (
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Price unavailable
            </div>
          )}
          {generatedAt && (
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.6rem",
                color: "var(--text-muted)",
                marginTop: "0.25rem",
                letterSpacing: "0.05em",
              }}
            >
              Generated: {new Date(generatedAt).toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";

export default function ForecastTable({ forecasts, currency = "USD" }) {
  const [expanded, setExpanded] = useState(false);

  if (!forecasts?.length) return null;

  const displayData = expanded ? forecasts : forecasts.slice(0, 7);

  const formatPrice = (p) => {
    if (p == null) return "—";
    if (p >= 1000) return p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (p >= 1) return p.toFixed(4);
    return p.toFixed(6);
  };

  const formatDate = (ds) => {
    const d = new Date(ds);
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };

  const firstPrice = forecasts[0]?.yhat || 0;

  return (
    <div className="cyber-card" style={{ marginBottom: "1.5rem" }}>
      <div className="tech-line" style={{ marginBottom: "1rem" }}>
        Forecast Data Table
      </div>

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
          }}
        >
          <thead>
            <tr>
              {["#", "Date", "Forecast Price", "Change", "Low (80%)", "High (80%)"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "0.5rem 0.75rem",
                    textAlign: h === "#" ? "center" : "left",
                    color: "var(--text-muted)",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    fontSize: "0.6rem",
                    borderBottom: "1px solid var(--border-dim)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayData.map((row, i) => {
              const change = firstPrice > 0 ? ((row.yhat - firstPrice) / firstPrice) * 100 : 0;
              const isUp = change >= 0;

              return (
                <tr
                  key={row.ds}
                  style={{
                    borderBottom: "1px solid rgba(0, 245, 255, 0.04)",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0, 245, 255, 0.03)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      textAlign: "center",
                      color: "var(--text-muted)",
                      fontSize: "0.65rem",
                    }}
                  >
                    {i + 1}
                  </td>
                  <td style={{ padding: "0.6rem 0.75rem", color: "var(--text-secondary)" }}>
                    {formatDate(row.ds)}
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color: "var(--text-primary)",
                      fontWeight: 600,
                    }}
                  >
                    {formatPrice(row.yhat)}{" "}
                    <span style={{ fontSize: "0.6rem", color: "var(--text-muted)" }}>{currency}</span>
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color: isUp ? "var(--neon-green)" : "#ff3232",
                      fontWeight: 600,
                    }}
                  >
                    {isUp ? "+" : ""}
                    {change.toFixed(2)}%
                  </td>
                  <td style={{ padding: "0.6rem 0.75rem", color: "var(--text-muted)" }}>
                    {row.lo80 != null ? formatPrice(row.lo80) : "—"}
                  </td>
                  <td style={{ padding: "0.6rem 0.75rem", color: "var(--text-muted)" }}>
                    {row.hi80 != null ? formatPrice(row.hi80) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {forecasts.length > 7 && (
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setExpanded(!expanded)}
          style={{ marginTop: "0.75rem", width: "100%" }}
        >
          {expanded ? "Show Less" : `Show All ${forecasts.length} Days`}
        </button>
      )}
    </div>
  );
}

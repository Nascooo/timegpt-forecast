import React, { useMemo } from "react";
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const TIMEFRAME_LABELS = { "7d": "7 Days", "30d": "30 Days", "90d": "3 Months" };

export default function PriceChart({ historical, forecast, timeframe, asset }) {
  const chartData = useMemo(() => {
    if (!historical || !forecast) return [];

    // Combine historical and forecast data
    const historicalPoints = historical.map((d) => ({
      date: d.ds,
      historical: d.y,
      forecast: null,
      lo80: null,
      hi80: null,
      lo90: null,
      hi90: null,
    }));

    // Add a bridge point (last historical = first forecast)
    const lastHistorical = historicalPoints[historicalPoints.length - 1];
    const forecastPoints = forecast.forecasts.map((d) => ({
      date: d.ds,
      historical: null,
      forecast: d.yhat,
      lo80: d.lo80,
      hi80: d.hi80,
      lo90: d.lo90,
      hi90: d.hi90,
    }));

    // Bridge: add last historical value to first forecast point
    if (forecastPoints.length > 0 && lastHistorical) {
      forecastPoints[0].historical = lastHistorical.historical;
    }

    return [...historicalPoints, ...forecastPoints];
  }, [historical, forecast]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const formatPrice = (value) => {
    if (value == null) return "";
    if (value >= 10000) return `$${(value / 1000).toFixed(1)}K`;
    if (value >= 1000) return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
    if (value >= 1) return `$${value.toFixed(2)}`;
    return `$${value.toFixed(6)}`;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    const isForecast = payload.some((p) => p.name === "forecast" && p.value != null);

    return (
      <div
        style={{
          background: "var(--bg-card)",
          border: `1px solid ${isForecast ? "rgba(255, 45, 120, 0.4)" : "rgba(0, 245, 255, 0.4)"}`,
          borderRadius: 4,
          padding: "0.75rem 1rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.75rem",
          minWidth: 160,
        }}
      >
        <div style={{ color: "var(--text-muted)", marginBottom: "0.5rem", letterSpacing: "0.05em" }}>
          {formatDate(label)}
          {isForecast && (
            <span
              style={{
                marginLeft: "0.5rem",
                color: "var(--neon-pink)",
                fontSize: "0.6rem",
                letterSpacing: "0.1em",
              }}
            >
              FORECAST
            </span>
          )}
        </div>
        {payload.map((entry) => {
          if (entry.value == null) return null;
          const colors = {
            historical: "var(--neon-cyan)",
            forecast: "var(--neon-pink)",
            lo80: "rgba(255, 45, 120, 0.5)",
            hi80: "rgba(255, 45, 120, 0.5)",
          };
          const labels = {
            historical: "Price",
            forecast: "Forecast",
            lo80: "Low (80%)",
            hi80: "High (80%)",
          };
          if (!labels[entry.name]) return null;
          return (
            <div key={entry.name} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", color: colors[entry.name] || "var(--text-primary)" }}>
              <span>{labels[entry.name]}</span>
              <span style={{ fontWeight: 600 }}>{formatPrice(entry.value)}</span>
            </div>
          );
        })}
      </div>
    );
  };

  // Find the boundary date between historical and forecast
  const boundaryDate = historical?.[historical.length - 1]?.ds;

  return (
    <div className="cyber-card" style={{ marginBottom: "1.5rem" }}>
      {/* Chart header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.25rem",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Price Chart — {asset?.ticker}
          </div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.65rem",
              color: "var(--text-muted)",
              letterSpacing: "0.08em",
              marginTop: "0.2rem",
            }}
          >
            Historical + {TIMEFRAME_LABELS[timeframe]} Forecast
          </div>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          <LegendItem color="var(--neon-cyan)" label="Historical" />
          <LegendItem color="var(--neon-pink)" label="Forecast" dashed />
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 245, 255, 0.06)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fill: "var(--text-muted)", fontSize: 10, fontFamily: "var(--font-mono)" }}
            axisLine={{ stroke: "rgba(0, 245, 255, 0.12)" }}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={formatPrice}
            tick={{ fill: "var(--text-muted)", fontSize: 10, fontFamily: "var(--font-mono)" }}
            axisLine={{ stroke: "rgba(0, 245, 255, 0.12)" }}
            tickLine={false}
            width={70}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* 90% confidence band */}
          <Area
            type="monotone"
            dataKey="hi90"
            stroke="none"
            fill="rgba(255, 45, 120, 0.04)"
            fillOpacity={1}
            connectNulls={false}
          />
          <Area
            type="monotone"
            dataKey="lo90"
            stroke="none"
            fill="var(--bg-card)"
            fillOpacity={1}
            connectNulls={false}
          />

          {/* 80% confidence band */}
          <Area
            type="monotone"
            dataKey="hi80"
            stroke="rgba(255, 45, 120, 0.2)"
            strokeWidth={1}
            fill="rgba(255, 45, 120, 0.08)"
            fillOpacity={1}
            connectNulls={false}
            strokeDasharray="4 2"
          />
          <Area
            type="monotone"
            dataKey="lo80"
            stroke="rgba(255, 45, 120, 0.2)"
            strokeWidth={1}
            fill="var(--bg-card)"
            fillOpacity={1}
            connectNulls={false}
            strokeDasharray="4 2"
          />

          {/* Historical price line */}
          <Line
            type="monotone"
            dataKey="historical"
            stroke="var(--neon-cyan)"
            strokeWidth={2}
            dot={false}
            connectNulls={false}
            style={{ filter: "drop-shadow(0 0 4px rgba(0, 245, 255, 0.6))" }}
          />

          {/* Forecast line */}
          <Line
            type="monotone"
            dataKey="forecast"
            stroke="var(--neon-pink)"
            strokeWidth={2}
            strokeDasharray="6 3"
            dot={false}
            connectNulls={false}
            style={{ filter: "drop-shadow(0 0 4px rgba(255, 45, 120, 0.6))" }}
          />

          {/* Boundary reference line */}
          {boundaryDate && (
            <ReferenceLine
              x={boundaryDate}
              stroke="rgba(255, 255, 255, 0.15)"
              strokeDasharray="4 4"
              label={{
                value: "NOW",
                position: "top",
                fill: "var(--text-muted)",
                fontSize: 9,
                fontFamily: "var(--font-mono)",
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function LegendItem({ color, label, dashed }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
      <svg width="24" height="10">
        <line
          x1="0"
          y1="5"
          x2="24"
          y2="5"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={dashed ? "5 3" : "none"}
        />
      </svg>
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.65rem",
          color: "var(--text-muted)",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
}

import React from "react";

export default function ErrorState({ error, onRetry }) {
  return (
    <div
      className="cyber-card hud-frame animate-slide-up"
      style={{
        textAlign: "center",
        padding: "2.5rem 2rem",
        borderColor: "rgba(255, 50, 50, 0.3)",
        background: "rgba(255, 50, 50, 0.04)",
      }}
    >
      {/* Error icon */}
      <div
        style={{
          width: 56,
          height: 56,
          margin: "0 auto 1.5rem",
          border: "2px solid rgba(255, 50, 50, 0.5)",
          borderRadius: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "var(--glow-red)",
          background: "rgba(255, 50, 50, 0.08)",
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ff3232" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "0.9rem",
          fontWeight: 700,
          color: "#ff3232",
          textShadow: "var(--glow-red)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          marginBottom: "0.75rem",
        }}
      >
        Forecast Error
      </div>

      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.8rem",
          color: "var(--text-secondary)",
          maxWidth: 480,
          margin: "0 auto 1.5rem",
          lineHeight: 1.6,
        }}
      >
        {error}
      </div>

      {onRetry && (
        <button className="btn btn-secondary" onClick={onRetry}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 .49-3.5" />
          </svg>
          Retry
        </button>
      )}
    </div>
  );
}

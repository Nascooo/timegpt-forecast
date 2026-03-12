import React, { useState, useEffect } from "react";

const LOADING_MESSAGES = [
  "Fetching historical price data...",
  "Preprocessing time series...",
  "Connecting to TimeGPT API...",
  "Running AI forecast model...",
  "Calculating confidence intervals...",
  "Generating 7-day forecast...",
  "Generating 30-day forecast...",
  "Generating 90-day forecast...",
  "Analyzing trend direction...",
  "Finalizing predictions...",
];

export default function LoadingState({ ticker }) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2200);

    const dotsTimer = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 400);

    return () => {
      clearInterval(msgTimer);
      clearInterval(dotsTimer);
    };
  }, []);

  return (
    <div
      className="cyber-card hud-frame animate-slide-up"
      style={{
        textAlign: "center",
        padding: "3rem 2rem",
        borderColor: "rgba(0, 245, 255, 0.2)",
      }}
    >
      {/* Animated radar/pulse icon */}
      <div
        style={{
          width: 80,
          height: 80,
          margin: "0 auto 2rem",
          position: "relative",
        }}
      >
        {/* Outer ring */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "2px solid rgba(0, 245, 255, 0.2)",
            borderRadius: "50%",
            animation: "pulse-glow 2s ease-in-out infinite",
          }}
        />
        {/* Middle ring */}
        <div
          style={{
            position: "absolute",
            inset: "12px",
            border: "2px solid rgba(0, 245, 255, 0.4)",
            borderRadius: "50%",
            animation: "pulse-glow 2s ease-in-out infinite 0.4s",
          }}
        />
        {/* Inner spinning ring */}
        <div
          style={{
            position: "absolute",
            inset: "24px",
            border: "2px solid transparent",
            borderTopColor: "var(--neon-cyan)",
            borderRightColor: "var(--neon-pink)",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            boxShadow: "var(--glow-cyan)",
          }}
        />
        {/* Center dot */}
        <div
          style={{
            position: "absolute",
            inset: "36px",
            background: "var(--neon-cyan)",
            borderRadius: "50%",
            boxShadow: "var(--glow-cyan)",
            animation: "pulse-glow 1s ease-in-out infinite",
          }}
        />
      </div>

      {/* Ticker */}
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          fontWeight: 700,
          color: "var(--neon-cyan)",
          textShadow: "var(--glow-cyan)",
          letterSpacing: "0.15em",
          marginBottom: "0.5rem",
        }}
      >
        {ticker}
      </div>

      {/* Status message */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.8rem",
          color: "var(--text-secondary)",
          letterSpacing: "0.05em",
          marginBottom: "2rem",
          minHeight: "1.5rem",
        }}
      >
        {LOADING_MESSAGES[msgIndex]}
        <span style={{ color: "var(--neon-cyan)" }}>{dots}</span>
      </div>

      {/* Progress bar */}
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          margin: "0 auto",
        }}
      >
        <div className="progress-bar">
          <div
            style={{
              height: "100%",
              borderRadius: 3,
              background: "linear-gradient(90deg, var(--neon-cyan), var(--neon-pink))",
              boxShadow: "0 0 10px rgba(0, 245, 255, 0.5)",
              animation: "loading-progress 8s ease-in-out infinite",
              width: "60%",
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes loading-progress {
          0% { width: 5%; }
          20% { width: 30%; }
          50% { width: 60%; }
          80% { width: 85%; }
          95% { width: 92%; }
          100% { width: 92%; }
        }
      `}</style>

      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.65rem",
          color: "var(--text-muted)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          marginTop: "1.5rem",
        }}
      >
        TimeGPT AI Model Processing — Please wait
      </div>
    </div>
  );
}

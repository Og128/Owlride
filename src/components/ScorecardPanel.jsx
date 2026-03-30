import React from "react";
import ScoreBar from "./ScoreBar";

/**
 * ScorecardPanel — floating overlay on the map showing the selected route's
 * Owlride Scorecard metrics and the Gemini AI analysis snippet.
 */
export default function ScorecardPanel({ route }) {
  if (!route) return null;

  const metrics = [
    { label: "Fun Score", value: route.funScore, max: 100, color: route.color, suffix: "/100" },
    {
      label: "Turn Density",
      value: Math.round(route.turnDensity * 10),
      max: 100,
      color: "#C1440E",
      suffix: "×10/km",
    },
    {
      label: "Scenic Stops",
      value: route.stops.length * 20,
      max: 100,
      color: "#4A6741",
      suffix: "/100",
    },
    {
      label: "Elevation",
      value: Math.min(99, Math.round(route.elevationM / 25)),
      max: 100,
      color: "#5C3D1E",
      suffix: "%",
    },
  ];

  return (
    <div
      style={{
        background: "rgba(250,244,232,0.96)",
        border: "2px dashed rgba(92,61,30,0.26)",
        borderRadius: 20,
        padding: "15px 18px",
        width: 232,
        backdropFilter: "blur(8px)",
        boxShadow: "0 8px 32px rgba(92,61,30,0.13)",
        animation: "slide-up 0.4s ease both",
      }}
    >
      <h2
        style={{
          fontFamily: "'Caveat', cursive",
          fontWeight: 700,
          fontSize: 17,
          color: route.color,
          marginBottom: 12,
        }}
      >
        📊 Owlride Scorecard
      </h2>

      {metrics.map((m, i) => (
        <div key={m.label} style={{ marginBottom: 9 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 3,
            }}
          >
            <span
              style={{
                fontSize: 9,
                fontWeight: 800,
                color: "#7A5C3A",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {m.label}
            </span>
            <span
              style={{
                fontFamily: "'Caveat', cursive",
                fontWeight: 700,
                fontSize: 15,
                color: m.color,
              }}
            >
              {m.value}
              {m.suffix}
            </span>
          </div>
          <ScoreBar
            percent={Math.min(100, (m.value / m.max) * 100)}
            color={m.color}
            delay={i * 100}
          />
        </div>
      ))}

      {/* Gemini analysis */}
      <div
        style={{
          marginTop: 11,
          paddingTop: 11,
          borderTop: "1px dashed rgba(92,61,30,0.18)",
        }}
      >
        <p
          style={{
            fontSize: 9,
            fontWeight: 800,
            color: "#7A5C3A",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: 6,
          }}
        >
          🤖 Gemini Analysis
        </p>
        <p
          style={{
            fontSize: 11,
            color: "#5C3D1E",
            lineHeight: 1.55,
            fontStyle: "italic",
            margin: 0,
          }}
        >
          "{route.geminiAnalysis.slice(0, 118)}…"
        </p>
      </div>
    </div>
  );
}

import React, { useState } from "react";

const MAP_STYLES = ["🗺️ Terrain", "✏️ Doodle", "🍃 Earthy"];

export default function TopBar({ routes, origin, destination }) {
  const [activeStyle, setActiveStyle] = useState("Doodle");

  return (
    <header
      style={{
        height: 50,
        background: "#E8D8BE",
        borderBottom: "1.5px solid rgba(92,61,30,0.18)",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 10,
        flexShrink: 0,
      }}
    >
      {routes.length > 0 ? (
        <>
          <p
            style={{
              fontFamily: "'Caveat', cursive",
              fontWeight: 700,
              fontSize: 15,
              color: "#5C3D1E",
              margin: 0,
            }}
          >
            🦉{" "}
            <span style={{ color: "#C1440E" }}>3 scenic routes</span> found ·
            click a card below to explore
          </p>
          <div
            style={{
              fontSize: 9,
              fontWeight: 900,
              color: "#7A5C3A",
              background: "rgba(92,61,30,0.1)",
              padding: "3px 10px",
              borderRadius: 99,
              border: "1px solid rgba(92,61,30,0.18)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            Gemini AI · Road Curvature Analysis
          </div>
        </>
      ) : (
        <p
          style={{
            fontFamily: "'Caveat', cursive",
            fontWeight: 700,
            fontSize: 15,
            color: "#7A5C3A",
            margin: 0,
          }}
        >
          🗺️ Enter your route in the sidebar and hit "Find Fun Routes!"
        </p>
      )}

      {/* Map style switcher */}
      <div style={{ marginLeft: "auto", display: "flex", gap: 5 }}>
        {MAP_STYLES.map((s) => {
          const label = s.split(" ")[1];
          return (
            <button
              key={s}
              onClick={() => setActiveStyle(label)}
              style={{
                background: activeStyle === label ? "#C1440E" : "transparent",
                color: activeStyle === label ? "white" : "#5C3D1E",
                border: `1.5px solid ${
                  activeStyle === label ? "#C1440E" : "rgba(92,61,30,0.22)"
                }`,
                borderRadius: 8,
                padding: "4px 10px",
                fontSize: 11,
                fontWeight: 800,
                cursor: "pointer",
                transition: "all 0.18s",
              }}
            >
              {s}
            </button>
          );
        })}
      </div>
    </header>
  );
}

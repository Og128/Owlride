import React, { useState } from "react";
import ScoreBar from "./ScoreBar";
import StarRating from "./StarRating";

export default function RouteCard({ route, isSelected, onSelect, index, onOpenMaps, onShare }) {
  const [hovered, setHovered] = useState(false);

  const stats = [
    { emoji: "🌀", value: route.turnCount, label: "Turns" },
    { emoji: "📐", value: `${route.turnDensity}/km`, label: "Density" },
    { emoji: "⏱", value: `+${route.detourMins}m`, label: "Detour" },
    { emoji: "⛰", value: `${route.elevationM}m`, label: "Climb" },
  ];

  return (
    <article
      onClick={() => onSelect(route.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: 1,
        minWidth: 200,
        background: isSelected ? route.colorLight : "white",
        border: `2.5px ${isSelected ? "solid" : "dashed"} ${
          isSelected ? route.color : "rgba(92,61,30,0.2)"
        }`,
        borderRadius: 22,
        padding: "13px 15px",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        transition: "all 0.32s cubic-bezier(0.34,1.56,0.64,1)",
        transform: isSelected
          ? "translateY(-11px) scale(1.025)"
          : hovered
          ? "translateY(-5px)"
          : "none",
        boxShadow: isSelected
          ? `0 18px 44px ${route.color}35`
          : hovered
          ? "0 6px 20px rgba(92,61,30,0.13)"
          : "0 2px 8px rgba(92,61,30,0.07)",
        animation: "slide-up 0.4s ease both",
        animationDelay: `${index * 0.12}s`,
      }}
    >
      {/* Tag badge */}
      <div
        style={{
          position: "absolute",
          top: 11,
          right: 11,
          background: isSelected ? route.color : "rgba(92,61,30,0.09)",
          color: isSelected ? "white" : "#5C3D1E",
          fontFamily: "'Caveat', cursive",
          fontWeight: 700,
          fontSize: 12,
          padding: "2px 10px",
          borderRadius: 99,
          transition: "all 0.25s",
        }}
      >
        {route.tag}
      </div>

      {/* Name + Fun Score */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 6,
        }}
      >
        <div style={{ paddingRight: 70 }}>
          <h3
            style={{
              fontFamily: "'Caveat', cursive",
              fontWeight: 700,
              fontSize: 20,
              color: route.color,
              lineHeight: 1.1,
              margin: 0,
            }}
          >
            {route.name}
          </h3>
          <p
            style={{
              fontSize: 10,
              fontWeight: 800,
              color: "#7A5C3A",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginTop: 2,
              marginBottom: 2,
            }}
          >
            {route.roadType}
          </p>
          <StarRating count={route.stars} color={route.color} />
        </div>

        {/* Big score number */}
        <div style={{ position: "absolute", top: 11, right: 60, textAlign: "right" }}>
          <div
            style={{
              fontFamily: "'Caveat', cursive",
              fontWeight: 700,
              fontSize: 42,
              color: route.color,
              lineHeight: 1,
            }}
          >
            {route.funScore}
          </div>
          <div
            style={{
              fontSize: 8,
              fontWeight: 800,
              color: "#7A5C3A",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Fun Score
          </div>
        </div>
      </div>

      {/* Fun bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 9 }}>
        <span
          style={{
            fontSize: 8,
            fontWeight: 800,
            color: "#7A5C3A",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
          }}
        >
          Fun
        </span>
        <ScoreBar percent={route.funScore} color={route.color} delay={index * 120} />
        <span
          style={{
            fontFamily: "'Caveat', cursive",
            fontWeight: 700,
            fontSize: 14,
            color: route.color,
          }}
        >
          {route.funScore}%
        </span>
      </div>

      {/* Stats grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr 1fr",
          gap: 5,
          marginBottom: 9,
        }}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              background: "rgba(255,255,255,0.55)",
              borderRadius: 10,
              padding: "5px 3px",
              textAlign: "center",
              border: "1px solid rgba(92,61,30,0.09)",
            }}
          >
            <div style={{ fontSize: 12 }}>{s.emoji}</div>
            <div
              style={{
                fontFamily: "'Caveat', cursive",
                fontWeight: 700,
                fontSize: 13,
                color: "#1A0F00",
              }}
            >
              {s.value}
            </div>
            <div
              style={{
                fontSize: 8,
                color: "#7A5C3A",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Stops */}
      <div
        style={{
          display: "flex",
          gap: 4,
          flexWrap: "wrap",
          marginBottom: isSelected ? 9 : 0,
        }}
      >
        {route.stops.slice(0, isSelected ? 5 : 3).map((stop, i) => (
          <div
            key={i}
            style={{
              background: "rgba(255,255,255,0.7)",
              border: "1px solid rgba(92,61,30,0.11)",
              borderRadius: 99,
              padding: "2px 7px",
              fontSize: 10,
              fontWeight: 700,
              color: "#5C3D1E",
              display: "flex",
              alignItems: "center",
              gap: 3,
            }}
          >
            <span style={{ fontSize: 11 }}>{stop.emoji}</span>
            <span>{stop.name.split(" ").slice(0, 2).join(" ")}</span>
          </div>
        ))}
      </div>

      {/* Action buttons — visible only when selected */}
      {isSelected && (
        <div
          style={{
            display: "flex",
            gap: 6,
            paddingTop: 9,
            borderTop: "1.5px dashed rgba(92,61,30,0.18)",
            animation: "fade-in 0.3s ease both",
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenMaps(route);
            }}
            style={{
              flex: 1,
              background: "#4285F4",
              color: "white",
              border: "none",
              borderRadius: 10,
              padding: "8px 6px",
              fontSize: 11,
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            📱 Open in Maps
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare(route);
            }}
            style={{
              flex: 1,
              background: "white",
              color: "#5C3D1E",
              border: "1.5px solid rgba(92,61,30,0.2)",
              borderRadius: 10,
              padding: "8px 6px",
              fontSize: 11,
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            🔗 Share Trip
          </button>
        </div>
      )}
    </article>
  );
}

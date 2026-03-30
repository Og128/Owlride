import React from "react";
import RouteCard from "./RouteCard";

/**
 * RouteCardDeck — bottom panel containing all 3 route comparison cards.
 */
export default function RouteCardDeck({
  routes,
  selectedId,
  onSelect,
  onOpenMaps,
  onShare,
}) {
  if (!routes.length) return null;

  return (
    <section
      style={{
        height: 268,
        flexShrink: 0,
        background: "#E8D8BE",
        borderTop: "2px solid rgba(92,61,30,0.18)",
        padding: "10px 12px 12px",
      }}
    >
      <div
        style={{
          fontFamily: "'Caveat', cursive",
          fontWeight: 700,
          fontSize: 15,
          color: "#5C3D1E",
          marginBottom: 7,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        🏆 Choose your adventure
        <span
          style={{
            fontSize: 9,
            fontWeight: 900,
            color: "#7A5C3A",
            background: "rgba(92,61,30,0.1)",
            padding: "2px 9px",
            borderRadius: 99,
            border: "1px solid rgba(92,61,30,0.18)",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          3 Routes · Ranked by Fun Score
        </span>
      </div>

      <div
        style={{
          display: "flex",
          gap: 9,
          height: "calc(100% - 30px)",
        }}
      >
        {routes.map((route, i) => (
          <RouteCard
            key={route.id}
            route={route}
            isSelected={selectedId === route.id}
            onSelect={onSelect}
            index={i}
            onOpenMaps={onOpenMaps}
            onShare={onShare}
          />
        ))}
      </div>
    </section>
  );
}

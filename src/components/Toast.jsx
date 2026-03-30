import React from "react";

export default function Toast({ message, emoji }) {
  if (!message) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 26,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#1A0F00",
        color: "white",
        padding: "11px 22px",
        borderRadius: 99,
        fontFamily: "'Caveat', cursive",
        fontWeight: 700,
        fontSize: 17,
        display: "flex",
        alignItems: "center",
        gap: 8,
        boxShadow: "0 8px 28px rgba(26,15,0,0.32)",
        animation: "slide-up 0.3s ease both",
        zIndex: 1000,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: 20 }}>{emoji}</span>
      {message}
    </div>
  );
}

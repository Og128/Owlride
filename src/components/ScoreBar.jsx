import React, { useState, useEffect } from "react";

/**
 * ScoreBar — animated horizontal progress bar.
 * Props:
 *   percent — 0–100
 *   color   — fill colour (hex / css)
 *   delay   — ms before animation starts (stagger effect)
 */
export default function ScoreBar({ percent, color, delay = 0 }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setWidth(percent), delay + 60);
    return () => clearTimeout(t);
  }, [percent, delay]);

  return (
    <div
      style={{ height: 8, borderRadius: 99, background: "rgba(92,61,30,0.13)", overflow: "hidden", flex: 1 }}
    >
      <div
        style={{
          height: "100%",
          borderRadius: 99,
          background: color,
          width: `${width}%`,
          transition: "width 0.95s cubic-bezier(0.34,1.56,0.64,1)",
        }}
      />
    </div>
  );
}

import React from "react";

export default function StarRating({ count, color = "#C8A96E" }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="12" height="12" viewBox="0 0 24 24">
          <path
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            fill={i <= count ? color : "none"}
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

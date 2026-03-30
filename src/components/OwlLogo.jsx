import React from "react";

/**
 * OwlLogo — hand-drawn SVG owl mascot.
 * Props:
 *   size    — pixel dimension (default 52)
 *   animate — enables floating + wiggling CSS animations
 */
export default function OwlLogo({ size = 52, animate = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      style={
        animate
          ? { animation: "float 3.5s ease-in-out infinite, wiggle 8s ease-in-out infinite 2s" }
          : {}
      }
    >
      {/* Wings */}
      <ellipse cx="15" cy="54" rx="11" ry="18" fill="#D4B87A" stroke="#1A0F00" strokeWidth="2.2" transform="rotate(-18 15 54)" />
      <ellipse cx="65" cy="54" rx="11" ry="18" fill="#D4B87A" stroke="#1A0F00" strokeWidth="2.2" transform="rotate(18 65 54)" />
      {/* Body */}
      <ellipse cx="40" cy="50" rx="22" ry="23" fill="#E8D4A0" stroke="#1A0F00" strokeWidth="2.5" />
      {/* Belly */}
      <ellipse cx="40" cy="54" rx="13" ry="15" fill="#FAF4E8" stroke="#1A0F00" strokeWidth="1.5" />
      <path d="M31 52Q40 49 49 52" stroke="#C8A96E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M29 59Q40 56 51 59" stroke="#C8A96E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* Head */}
      <circle cx="40" cy="27" r="21" fill="#E8D4A0" stroke="#1A0F00" strokeWidth="2.5" />
      {/* Ear tufts */}
      <path d="M23 11L19 2L28 8Z" fill="#C8A96E" stroke="#1A0F00" strokeWidth="2" strokeLinejoin="round" />
      <path d="M57 11L61 2L52 8Z" fill="#C8A96E" stroke="#1A0F00" strokeWidth="2" strokeLinejoin="round" />
      {/* Eye whites */}
      <circle cx="31" cy="26" r="9" fill="white" stroke="#1A0F00" strokeWidth="2" />
      <circle cx="49" cy="26" r="9" fill="white" stroke="#1A0F00" strokeWidth="2" />
      {/* Pupils */}
      <circle cx="32" cy="26" r="5" fill="#1A0F00" />
      <circle cx="50" cy="26" r="5" fill="#1A0F00" />
      {/* Gleam */}
      <circle cx="33.5" cy="24" r="2" fill="white" />
      <circle cx="51.5" cy="24" r="2" fill="white" />
      {/* Beak */}
      <path d="M40 30L36 37L44 37Z" fill="#C1440E" stroke="#1A0F00" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Feet */}
      <path d="M31 71L27 76M31 71L31 76M31 71L35 76" stroke="#1A0F00" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M49 71L45 76M49 71L49 76M49 71L53 76" stroke="#1A0F00" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

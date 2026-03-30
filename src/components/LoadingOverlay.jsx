import React, { useState, useEffect } from "react";
import OwlLogo from "./OwlLogo";

const STEPS = [
  "🏔️ Scanning mountain passes…",
  "🌀 Counting hairpin turns…",
  "☕ Locating hidden gems…",
  "📐 Calculating fun scores…",
  "🤖 Asking Gemini AI…",
];

export default function LoadingOverlay() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setStep((s) => (s < STEPS.length - 1 ? s + 1 : s)),
      480
    );
    return () => clearInterval(t);
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(240,230,208,0.9)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: 28,
          border: "2.5px dashed rgba(92,61,30,0.28)",
          padding: "30px 40px",
          textAlign: "center",
          boxShadow: "0 20px 60px rgba(92,61,30,0.15)",
          animation: "bounce-in 0.5s ease both",
        }}
      >
        <div
          style={{
            animation:
              "float 2.5s ease-in-out infinite, wiggle 5s ease-in-out infinite 1s",
          }}
        >
          <OwlLogo size={86} />
        </div>

        <p
          style={{
            fontFamily: "'Caveat', cursive",
            fontWeight: 700,
            fontSize: 24,
            color: "#5C3D1E",
            margin: "12px 0 16px",
          }}
        >
          Scouting the fun roads…
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            textAlign: "left",
          }}
        >
          {STEPS.map((s, i) => (
            <div
              key={s}
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: i <= step ? "#5C3D1E" : "#C0A880",
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "color 0.3s",
              }}
            >
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: i <= step ? "#C1440E" : "#C0A880",
                  flexShrink: 0,
                  transition: "background 0.3s",
                }}
              />
              {s}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

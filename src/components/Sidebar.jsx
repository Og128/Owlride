import React, { useState } from "react";
import OwlLogo from "./OwlLogo";
import { PLACES, PREFERENCES } from "../data/routes";

const PIN_COLORS = ["#4A6741", "#5C3D1E", "#5C3D1E", "#5C3D1E", "#C1440E"];
const LABELS = ["START", "VIA", "VIA", "VIA", "END"];

export default function Sidebar({ waypoints, setWaypoints, onSearch, loading }) {
  const [focused, setFocused] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [prefs, setPrefs] = useState(() =>
    Object.fromEntries(PREFERENCES.map((p) => [p.key, p.default]))
  );

  /* ── Waypoint helpers ── */
  const updateWaypoint = (i, value) => {
    const next = [...waypoints];
    next[i] = value;
    setWaypoints(next);
    setSuggestions(
      value.length > 1 ? PLACES.filter((p) => p.toLowerCase().includes(value.toLowerCase())) : []
    );
  };

  const addWaypoint = () => {
    if (waypoints.length < 5) setWaypoints([...waypoints, ""]);
  };

  const removeWaypoint = (i) => {
    if (waypoints.length > 2) setWaypoints(waypoints.filter((_, j) => j !== i));
  };

  const canSearch =
    !loading &&
    waypoints[0]?.trim().length > 0 &&
    waypoints[waypoints.length - 1]?.trim().length > 0;

  return (
    <aside
      style={{
        width: 320,
        height: "100%",
        background: "#F0E6D0",
        borderRight: "2px solid rgba(92,61,30,0.18)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      {/* ── Logo ── */}
      <header
        style={{
          padding: "16px 18px 14px",
          borderBottom: "1.5px dashed rgba(92,61,30,0.22)",
          background: "#E8D8BE",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <OwlLogo size={54} animate />
          <div>
            <h1
              style={{
                fontFamily: "'Caveat', cursive",
                fontWeight: 700,
                fontSize: 31,
                color: "#C1440E",
                lineHeight: 0.9,
                margin: 0,
              }}
            >
              Owlride
            </h1>
            <p
              style={{
                fontSize: 10,
                fontWeight: 800,
                color: "#7A5C3A",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginTop: 3,
                margin: 0,
              }}
            >
              The journey is the destination
            </p>
          </div>
        </div>
      </header>

      {/* ── Scrollable body ── */}
      <div style={{ flex: 1, overflow: "auto", padding: "15px 13px" }}>
        <p
          style={{
            fontFamily: "'Caveat', cursive",
            fontWeight: 700,
            fontSize: 17,
            color: "#5C3D1E",
            marginBottom: 11,
          }}
        >
          🗺️ Plot your adventure
        </p>

        {/* Route input timeline */}
        <div style={{ display: "flex", gap: 8 }}>
          {/* Dot timeline */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: 11,
              paddingBottom: 2,
            }}
          >
            {waypoints.map((_, i) => {
              const isLast = i === waypoints.length - 1;
              const color = i === 0 ? PIN_COLORS[0] : isLast ? PIN_COLORS[4] : PIN_COLORS[2];
              return (
                <React.Fragment key={i}>
                  <div
                    style={{
                      width: 13,
                      height: 13,
                      borderRadius: "50%",
                      background: color,
                      border: "2.5px solid #F0E6D0",
                      boxShadow: `0 0 0 2px ${color}`,
                      flexShrink: 0,
                    }}
                  />
                  {!isLast && (
                    <div
                      style={{
                        width: 0,
                        flex: 1,
                        minHeight: 26,
                        borderRight: "2.5px dashed rgba(92,61,30,0.24)",
                        margin: "2px 0",
                      }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Input fields */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            {waypoints.map((val, i) => {
              const isLast = i === waypoints.length - 1;
              const labelIdx = i === 0 ? 0 : isLast ? 4 : Math.min(i, 3);
              const pinColor = PIN_COLORS[labelIdx];

              return (
                <div key={i} style={{ position: "relative" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      background: focused === i ? `${pinColor}18` : "white",
                      border: `2px ${focused === i ? "solid" : "dashed"} ${
                        focused === i ? pinColor : "rgba(92,61,30,0.24)"
                      }`,
                      borderRadius: 12,
                      overflow: "hidden",
                      transition: "all 0.18s",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 8,
                        fontWeight: 900,
                        color: pinColor,
                        padding: "0 7px",
                        letterSpacing: "0.06em",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {LABELS[labelIdx]}
                    </span>
                    <input
                      value={val}
                      onChange={(e) => updateWaypoint(i, e.target.value)}
                      onFocus={() => setFocused(i)}
                      onBlur={() =>
                        setTimeout(() => {
                          setFocused(null);
                          setSuggestions([]);
                        }, 180)
                      }
                      placeholder={
                        i === 0
                          ? "Starting point…"
                          : isLast
                          ? "Final destination…"
                          : "Add a stop…"
                      }
                      style={{
                        flex: 1,
                        border: "none",
                        outline: "none",
                        padding: "10px 7px 10px 0",
                        fontSize: 12,
                        fontWeight: 700,
                        background: "transparent",
                        color: "#1A0F00",
                        fontFamily: "'Nunito', sans-serif",
                      }}
                    />
                    {i > 1 && i < waypoints.length - 1 && (
                      <button
                        onClick={() => removeWaypoint(i)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: "#7A5C3A",
                          padding: "0 8px",
                          fontSize: 16,
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {/* Autocomplete dropdown */}
                  {focused === i && suggestions.length > 0 && (
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        right: 0,
                        zIndex: 200,
                        background: "white",
                        border: "2px solid rgba(92,61,30,0.18)",
                        borderRadius: 12,
                        overflow: "hidden",
                        boxShadow: "0 8px 28px rgba(92,61,30,0.14)",
                      }}
                    >
                      {suggestions.slice(0, 5).map((s) => (
                        <div
                          key={s}
                          onMouseDown={() => {
                            updateWaypoint(i, s);
                            setSuggestions([]);
                          }}
                          style={{
                            padding: "9px 13px",
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 700,
                            color: "#5C3D1E",
                            borderBottom: "1px solid rgba(92,61,30,0.07)",
                            display: "flex",
                            alignItems: "center",
                            gap: 7,
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = "#F0E6D0")}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        >
                          📍 {s}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Add waypoint */}
        {waypoints.length < 5 && (
          <button
            onClick={addWaypoint}
            style={{
              width: "100%",
              marginTop: 7,
              background: "none",
              border: "2px dashed rgba(92,61,30,0.22)",
              borderRadius: 12,
              padding: "8px",
              fontSize: 12,
              fontWeight: 700,
              color: "#7A5C3A",
              cursor: "pointer",
              transition: "all 0.18s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#C1440E";
              e.currentTarget.style.color = "#C1440E";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(92,61,30,0.22)";
              e.currentTarget.style.color = "#7A5C3A";
            }}
          >
            ＋ Add Waypoint
          </button>
        )}

        {/* Fun Preferences */}
        <div style={{ marginTop: 18 }}>
          <p
            style={{
              fontFamily: "'Caveat', cursive",
              fontWeight: 700,
              fontSize: 16,
              color: "#5C3D1E",
              marginBottom: 9,
            }}
          >
            🎯 Fun Preferences
          </p>
          {PREFERENCES.map((pref) => (
            <label
              key={pref.key}
              onClick={() => setPrefs((p) => ({ ...p, [pref.key]: !p[pref.key] }))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 0",
                cursor: "pointer",
                borderBottom: "1px dashed rgba(92,61,30,0.09)",
              }}
            >
              <div
                style={{
                  width: 17,
                  height: 17,
                  borderRadius: 5,
                  flexShrink: 0,
                  background: prefs[pref.key] ? "#C1440E" : "transparent",
                  border: `2px solid ${prefs[pref.key] ? "#C1440E" : "rgba(92,61,30,0.25)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 9,
                  color: "white",
                  fontWeight: 900,
                  transition: "all 0.18s",
                }}
              >
                {prefs[pref.key] ? "✓" : ""}
              </div>
              <span style={{ fontSize: 13 }}>{pref.emoji}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#5C3D1E" }}>{pref.label}</span>
            </label>
          ))}
        </div>

        {/* Tags */}
        <div style={{ marginTop: 14, display: "flex", gap: 5, flexWrap: "wrap" }}>
          {["Curvy Roads", "No Highways", "Max Fun", "Hidden Gems"].map((tag) => (
            <div
              key={tag}
              style={{
                background: "#E8D8BE",
                border: "1.5px dashed rgba(92,61,30,0.24)",
                borderRadius: 99,
                padding: "3px 9px",
                fontSize: 10,
                fontWeight: 800,
                color: "#5C3D1E",
              }}
            >
              ✓ {tag}
            </div>
          ))}
        </div>
      </div>

      {/* ── Search CTA ── */}
      <footer style={{ padding: "13px 13px 15px", borderTop: "1.5px dashed rgba(92,61,30,0.22)" }}>
        <button
          onClick={canSearch ? onSearch : undefined}
          disabled={!canSearch}
          style={{
            width: "100%",
            padding: "15px",
            background: canSearch
              ? "linear-gradient(135deg, #C1440E, #E8724A)"
              : "rgba(92,61,30,0.15)",
            border: "none",
            borderRadius: 18,
            cursor: canSearch ? "pointer" : "default",
            color: "white",
            fontFamily: "'Caveat', cursive",
            fontWeight: 700,
            fontSize: 23,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transition: "all 0.28s cubic-bezier(0.34,1.56,0.64,1)",
            boxShadow: canSearch ? "0 8px 28px rgba(193,68,14,0.44)" : "none",
          }}
          onMouseEnter={(e) => {
            if (canSearch) e.currentTarget.style.transform = "scale(1.04)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          {loading ? (
            <>
              <div
                style={{
                  width: 21,
                  height: 21,
                  borderRadius: "50%",
                  border: "2.5px solid rgba(255,255,255,0.3)",
                  borderTopColor: "white",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              Scouting roads…
            </>
          ) : (
            "🦉 Find Fun Routes!"
          )}
        </button>
        <p
          style={{
            textAlign: "center",
            marginTop: 7,
            fontSize: 10,
            color: "#7A5C3A",
            fontWeight: 800,
          }}
        >
          Powered by Gemini AI · Owlride v1.0
        </p>
      </footer>
    </aside>
  );
}

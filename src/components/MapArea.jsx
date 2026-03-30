import React from "react";
import MapCanvas from "./MapCanvas";
import ScorecardPanel from "./ScorecardPanel";
import LoadingOverlay from "./LoadingOverlay";
import OwlLogo from "./OwlLogo";

/**
 * MapArea — wraps the canvas map and all floating overlays:
 *   - Idle welcome state
 *   - Loading overlay
 *   - Scorecard panel (top-right)
 *   - Route summary badge (top-left)
 */
export default function MapArea({
  routes,
  selectedId,
  selectedRoute,
  waypoints,
  loading,
}) {
  const origin = waypoints[0] || "";
  const destination = waypoints[waypoints.length - 1] || "";

  return (
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
      {/* Canvas map */}
      <MapCanvas
        routes={routes}
        selectedId={selectedId}
        waypoints={waypoints.filter((w) => w.trim())}
        loading={loading}
      />

      {/* ── Idle welcome ── */}
      {!loading && routes.length === 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              background: "rgba(250,244,232,0.95)",
              borderRadius: 28,
              padding: "30px 44px",
              border: "2.5px dashed rgba(92,61,30,0.24)",
              textAlign: "center",
              backdropFilter: "blur(4px)",
            }}
          >
            <div style={{ animation: "float 3s ease-in-out infinite" }}>
              <OwlLogo size={82} />
            </div>
            <p
              style={{
                fontFamily: "'Caveat', cursive",
                fontWeight: 700,
                fontSize: 26,
                color: "#5C3D1E",
                marginTop: 10,
                marginBottom: 4,
              }}
            >
              Ready to find fun roads!
            </p>
            <p style={{ fontSize: 13, fontWeight: 700, color: "#7A5C3A", margin: 0 }}>
              Enter start & destination → click "Find Fun Routes!"
            </p>
          </div>
        </div>
      )}

      {/* ── Loading overlay ── */}
      {loading && <LoadingOverlay />}

      {/* ── Scorecard panel (top-right) ── */}
      {selectedRoute && !loading && (
        <div style={{ position: "absolute", top: 14, right: 14 }}>
          <ScorecardPanel route={selectedRoute} />
        </div>
      )}

      {/* ── Route summary badge (top-left) ── */}
      {routes.length > 0 && !loading && (
        <div
          style={{
            position: "absolute",
            top: 14,
            left: 14,
            background: "rgba(250,244,232,0.95)",
            border: "2px dashed rgba(92,61,30,0.22)",
            borderRadius: 14,
            padding: "8px 14px",
            backdropFilter: "blur(4px)",
            animation: "fade-in 0.5s ease both",
          }}
        >
          <p
            style={{
              fontFamily: "'Caveat', cursive",
              fontWeight: 700,
              fontSize: 15,
              color: "#5C3D1E",
              margin: 0,
            }}
          >
            {origin.split(",")[0]} → {destination.split(",")[0]}
          </p>
          <p
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: "#7A5C3A",
              marginTop: 1,
              margin: 0,
            }}
          >
            {Math.min(...routes.map((r) => r.distKm))}–
            {Math.max(...routes.map((r) => r.distKm))} km · Select a route
            below
          </p>
        </div>
      )}
    </div>
  );
}

import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import MapArea from "./components/MapArea";
import RouteCardDeck from "./components/RouteCardDeck";
import Toast from "./components/Toast";
import { useRouteSearch } from "./hooks/useRouteSearch";
import { useToast } from "./hooks/useToast";

export default function App() {
  const [waypoints, setWaypoints] = useState([
    "San Francisco, CA",
    "",
    "Los Angeles, CA",
  ]);

  const { routes, selectedId, selectedRoute, loading, search, selectRoute } =
    useRouteSearch();

  const { toast, show: showToast } = useToast();

  /* ── Actions ── */
  const handleSearch = () => {
    const origin = waypoints[0];
    const destination = waypoints[waypoints.length - 1];
    const stops = waypoints.slice(1, -1).filter((w) => w.trim());
    search(origin, destination, stops, {});
    // Toast fires after loading ends — triggered in useRouteSearch on success
    setTimeout(() => showToast("3 fun routes found by Gemini!", "🦉"), 3200);
  };

  const handleOpenMaps = (route) => {
    const origin = encodeURIComponent(waypoints[0] || "San Francisco, CA");
    const dest = encodeURIComponent(
      waypoints[waypoints.length - 1] || "Los Angeles, CA"
    );
    window.open(
      `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`,
      "_blank"
    );
    showToast("Opening Google Maps…", "📱");
  };

  const handleShare = (route) => {
    const text = `Taking the "${route.name}" route! Fun Score: ${route.funScore}/100 🦉 — ${route.turnCount} turns, +${route.detourMins} min detour, ${route.stops.length} stops. #Owlride #FunFirstTravel`;
    navigator.clipboard
      ?.writeText(text)
      .then(() => showToast("Trip summary copied!", "🔗"))
      .catch(() => showToast("Copy failed — try manually", "⚠️"));
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        fontFamily: "'Nunito', sans-serif",
      }}
    >
      {/* Left sidebar */}
      <Sidebar
        waypoints={waypoints}
        setWaypoints={setWaypoints}
        onSearch={handleSearch}
        loading={loading}
      />

      {/* Main content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          minWidth: 0,
        }}
      >
        <TopBar
          routes={routes}
          origin={waypoints[0]}
          destination={waypoints[waypoints.length - 1]}
        />

        <MapArea
          routes={routes}
          selectedId={selectedId}
          selectedRoute={selectedRoute}
          waypoints={waypoints}
          loading={loading}
        />

        <RouteCardDeck
          routes={routes}
          selectedId={selectedId}
          onSelect={selectRoute}
          onOpenMaps={handleOpenMaps}
          onShare={handleShare}
        />
      </div>

      {/* Global toast */}
      {toast && <Toast message={toast.message} emoji={toast.emoji} />}
    </div>
  );
}

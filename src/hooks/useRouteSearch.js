import { useState, useCallback } from "react";
import { MOCK_ROUTES } from "../data/routes";

/**
 * useRouteSearch
 * Encapsulates all route-searching logic.
 * Swap the mock timeout for a real Gemini API call here.
 */
export function useRouteSearch() {
  const [routes, setRoutes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = useCallback(async (origin, destination, waypoints, preferences) => {
    setLoading(true);
    setRoutes([]);
    setSelectedId(null);
    setError(null);

    try {
      /*
       * ── REAL GEMINI INTEGRATION ──────────────────────────────────────────
       * Replace this block with an actual API call, e.g.:
       *
       * const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" + process.env.REACT_APP_GEMINI_API_KEY, {
       *   method: "POST",
       *   headers: { "Content-Type": "application/json" },
       *   body: JSON.stringify({
       *     contents: [{
       *       parts: [{
       *         text: `Generate 3 fun driving routes from "${origin}" to "${destination}".
       *                Prioritize: mountain passes, curvy roads, scenic detours.
       *                Preferences: ${JSON.stringify(preferences)}.
       *                Return JSON with: name, tag, funScore, turnCount, turnDensity,
       *                distKm, durationMins, detourMins, elevationM, roadType, stops[], geminiAnalysis`
       *       }]
       *     }]
       *   })
       * });
       * const data = await response.json();
       * const result = JSON.parse(data.candidates[0].content.parts[0].text);
       * setRoutes(result.routes);
       * ────────────────────────────────────────────────────────────────────
       */

      // Mock: simulate network delay
      await new Promise((res) => setTimeout(res, 3000));
      setRoutes(MOCK_ROUTES);
      setSelectedId(MOCK_ROUTES[0].id);
    } catch (err) {
      setError(err.message || "Failed to find routes. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const selectRoute = useCallback((id) => {
    setSelectedId(id);
  }, []);

  const selectedRoute = routes.find((r) => r.id === selectedId) || null;

  return { routes, selectedId, selectedRoute, loading, error, search, selectRoute };
}

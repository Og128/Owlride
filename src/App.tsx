import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Map } from './components/Map';
import { RouteCards } from './components/RouteCards';
import { RouteOption, Highlight } from './types';
import { analyzeRoute, getScenicPivotPoints, PivotPoint } from './services/gemini';
import { motion, AnimatePresence } from 'motion/react';
import { Bird, AlertCircle, Search as SearchIcon, MapPin, Wind } from 'lucide-react';

const MAPBOX_TOKEN = process.env.MAPBOX_ACCESS_TOKEN || 'pk.eyJ1IjoiYWlzdHVkaW8iLCJhIjoiY204Z3N6Z3N6MGN6ZzJqcHh6Z3N6MGN6eiJ9.YWlzdHVkaW8';

export default function App() {
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [startValue, setStartValue] = useState('');
  const [endValue, setEndValue] = useState('');
  const [waypointsValues, setWaypointsValues] = useState<string[]>([]);

  const reverseGeocode = async (lng: number, lat: number): Promise<string | null> => {
    try {
      const resp = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&limit=1`);
      const data = await resp.json();
      if (data.features && data.features.length > 0) {
        return data.features[0].place_name;
      }
      return null;
    } catch (e) {
      console.error("Reverse geocoding error", e);
      return null;
    }
  };

  const handleSetPoint = async (type: 'start' | 'end' | 'waypoint', index: number | null, lng: number, lat: number) => {
    const address = await reverseGeocode(lng, lat);
    if (!address) return;

    if (type === 'start') {
      setStartValue(address);
    } else if (type === 'end') {
      setEndValue(address);
    } else if (type === 'waypoint' && index !== null) {
      const newWps = [...waypointsValues];
      if (index === -1) {
        // Add new waypoint
        setWaypointsValues([...waypointsValues, address]);
      } else {
        // Update existing waypoint
        newWps[index] = address;
        setWaypointsValues(newWps);
      }
    }
  };

  const geocode = async (query: string): Promise<[number, number] | null> => {
    try {
      const resp = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&limit=1`);
      const data = await resp.json();
      if (data.features && data.features.length > 0) {
        return data.features[0].center;
      }
      return null;
    } catch (e) {
      console.error("Geocoding error", e);
      return null;
    }
  };

  const handleSearch = async (start: string, end: string, waypoints: string[]) => {
    setIsLoading(true);
    setError(null);
    setRoutes([]);
    setSelectedRouteId(null);

    try {
      // 1. AI Strategy
      setLoadingStep("Identifying legendary riding roads...");
      const pivots = await getScenicPivotPoints(start, end);
      
      // 2. Geocoding
      setLoadingStep("Mapping your adventure...");
      const startCoord = await geocode(start);
      const endCoord = await geocode(end);
      const userWpCoords = await Promise.all(waypoints.map(w => geocode(w)));
      
      if (!startCoord || !endCoord) {
        setError("Could not find start or end location. Please be more specific!");
        setIsLoading(false);
        return;
      }

      const validUserWps = userWpCoords.filter((c): c is [number, number] => c !== null);
      
      // Helper to sort waypoints logically between start and end
      const sortWps = (wps: [number, number][]) => {
        const vecX = endCoord[0] - startCoord[0];
        const vecY = endCoord[1] - startCoord[1];
        return [...wps].sort((a, b) => {
          const projA = ((a[0] - startCoord[0]) * vecX + (a[1] - startCoord[1]) * vecY);
          const projB = ((b[0] - startCoord[0]) * vecX + (b[1] - startCoord[1]) * vecY);
          return projA - projB;
        });
      };

      const sortedUserWps = sortWps(validUserWps);

      // Similarity check helper
      const calculateSimilarity = (coordsA: [number, number][], coordsB: [number, number][]) => {
        let similarPoints = 0;
        const threshold = 0.002; // ~200m tolerance
        const sampleStep = Math.max(1, Math.floor(coordsA.length / 50));
        const sampledA = coordsA.filter((_, i) => i % sampleStep === 0);

        sampledA.forEach((ptA) => {
          const isClose = coordsB.some((ptB) => {
            const dist = Math.sqrt(Math.pow(ptA[0] - ptB[0], 2) + Math.pow(ptA[1] - ptB[1], 2));
            return dist < threshold;
          });
          if (isClose) similarPoints++;
        });
        return similarPoints / sampledA.length;
      };

      // 3. Multi-Routing (4 Profiles)
      setLoadingStep("Calculating 4 distinct itineraries...");

      // Request 1: FASTEST (Standard)
      const fastCoords = [startCoord, ...sortedUserWps, endCoord];
      const fastString = fastCoords.map(c => `${c[0]},${c[1]}`).join(';');
      const fastResp = await fetch(
        `https://api.mapbox.com/directions/v5/mapbox/driving/${fastString}?geometries=geojson&steps=true&access_token=${MAPBOX_TOKEN}`
      );
      const fastData = await fastResp.json();

      // Request 2: FUN/FASTEST (No Highways, stay close)
      const scenicResp = await fetch(
        `https://api.mapbox.com/directions/v5/mapbox/driving/${fastString}?exclude=motorway&geometries=geojson&steps=true&access_token=${MAPBOX_TOKEN}`
      );
      const scenicData = await scenicResp.json();

      // Request 3 & 4: THE FUN ONES (Pivot Waypoints + No Highways)
      const funRoutesData: any[] = [];
      for (let i = 0; i < pivots.length; i++) {
        const pivot = pivots[i];
        const funWps = sortWps([...validUserWps, pivot.coordinates]);
        const funCoords = [startCoord, ...funWps, endCoord];
        const funString = funCoords.map(c => `${c[0]},${c[1]}`).join(';');
        const funResp = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${funString}?exclude=motorway&geometries=geojson&steps=true&access_token=${MAPBOX_TOKEN}`
        );
        const data = await funResp.json();
        if (data.routes?.[0]) {
          funRoutesData.push({ ...data.routes[0], pivot });
        }
      }

      // Selection Logic: Pick the best single route from each request
      const rawRoutes: any[] = [];
      if (fastData.routes?.[0]) rawRoutes.push({ ...fastData.routes[0], type: 'Fastest Path' });
      if (scenicData.routes?.[0]) rawRoutes.push({ ...scenicData.routes[0], type: 'Fun/Fastest' });
      
      // Filter and add Fun routes based on similarity constraints
      for (const funRoute of funRoutesData) {
        const isTooSimilar = rawRoutes.some(existing => 
          calculateSimilarity(funRoute.geometry.coordinates, existing.geometry.coordinates) > 0.5
        );
        
        if (!isTooSimilar) {
          rawRoutes.push({ ...funRoute, type: 'The Fun One' });
        }
      }

      if (rawRoutes.length === 0) {
        setError("No routes found between these locations.");
        setIsLoading(false);
        return;
      }

      // 4. AI Analysis
      setLoadingStep("AI is scoring the curves and scenery...");
      const analyzedRoutes: RouteOption[] = await Promise.all(
        rawRoutes.map(async (r: any, idx: number) => {
          const maneuvers = r.legs?.flatMap((leg: any) => 
            leg.steps?.map((step: any) => step.maneuver?.instruction)
          ).filter(Boolean) || [];

          const routeWps = r.pivot 
            ? [...waypoints, r.pivot.name]
            : waypoints;

          const scorecard = await analyzeRoute(start, end, routeWps, {
            distance: r.distance,
            duration: r.duration,
            geometry: r.geometry,
            maneuvers: maneuvers.slice(0, 100)
          });

          return {
            id: `route-${idx}`,
            name: scorecard.routeName || r.type || `Option ${idx + 1}`,
            distance: r.distance,
            duration: r.duration,
            geometry: r.geometry,
            scorecard
          };
        })
      );

      setRoutes(analyzedRoutes);
      setSelectedRouteId(analyzedRoutes[0].id);
    } catch (e) {
      console.error("Search error", e);
      setError("Something went wrong while planning your trip. Try again!");
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const selectedRoute = routes.find(r => r.id === selectedRouteId);
  const highlights = selectedRoute?.scorecard.highlights || [];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans">
      <Sidebar 
        onSearch={handleSearch} 
        isLoading={isLoading} 
        startValue={startValue}
        endValue={endValue}
        waypointsValues={waypointsValues}
        setStartValue={setStartValue}
        setEndValue={setEndValue}
        setWaypointValue={(idx, v) => {
          const newWps = [...waypointsValues];
          newWps[idx] = v;
          setWaypointsValues(newWps);
        }}
        addWaypoint={() => setWaypointsValues([...waypointsValues, ''])}
        removeWaypoint={(idx) => setWaypointsValues(waypointsValues.filter((_, i) => i !== idx))}
      />
      
      <main className="flex-1 relative">
        <Map 
          routes={routes} 
          selectedRouteId={selectedRouteId} 
          onRouteSelect={setSelectedRouteId}
          highlights={highlights}
          onSetPoint={handleSetPoint}
          waypointsCount={waypointsValues.length}
        />

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-8 left-1/2 -translate-x-1/2 bg-red-50 border border-red-200 p-4 rounded-2xl shadow-xl flex items-center gap-3 z-50"
            >
              <AlertCircle className="text-red-500 w-5 h-5" />
              <p className="text-sm font-bold text-red-700">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading && routes.length === 0 && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-sm z-40 flex flex-col items-center justify-center">
            <motion.div
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, -5, 5, 0]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-24 h-24 bg-orange-400 rounded-3xl flex items-center justify-center shadow-2xl mb-6"
            >
              <Bird className="text-white w-14 h-14" />
            </motion.div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">{loadingStep || "Planning your adventure..."}</h2>
            <div className="flex items-center gap-2 text-slate-500 font-medium italic">
              <Wind className="w-4 h-4 animate-pulse" />
              <span>"The journey is better than the destination."</span>
            </div>
          </div>
        )}

        <RouteCards 
          routes={routes} 
          selectedRouteId={selectedRouteId} 
          onSelect={setSelectedRouteId} 
        />
      </main>
    </div>
  );
}

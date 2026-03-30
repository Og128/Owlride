import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { RouteOption, Highlight } from '../types';
import { MapPin, Coffee, Utensils, Eye, Fuel, Plus } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

interface MapProps {
  routes: RouteOption[];
  selectedRouteId: string | null;
  onRouteSelect: (id: string) => void;
  highlights: Highlight[];
  onSetPoint: (type: 'start' | 'end' | 'waypoint', index: number | null, lng: number, lat: number) => void;
  waypointsCount: number;
}

// Placeholder token if not provided
const MAPBOX_TOKEN = process.env.MAPBOX_ACCESS_TOKEN || 'pk.eyJ1IjoiYWlzdHVkaW8iLCJhIjoiY204Z3N6Z3N6MGN6ZzJqcHh6Z3N6MGN6eiJ9.YWlzdHVkaW8';

export function Map({ routes, selectedRouteId, onRouteSelect, highlights, onSetPoint, waypointsCount }: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, lng: number, lat: number } | null>(null);

  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/outdoors-v12',
      center: [-122.4194, 37.7749],
      zoom: 12,
      attributionControl: false
    });

    m.addControl(new mapboxgl.NavigationControl(), 'top-right');

    m.on('load', () => {
      setIsLoaded(true);
    });

    m.on('contextmenu', (e) => {
      e.preventDefault();
      setContextMenu({
        x: e.point.x,
        y: e.point.y,
        lng: e.lngLat.lng,
        lat: e.lngLat.lat
      });
    });

    m.on('click', () => {
      setContextMenu(null);
    });

    m.on('drag', () => {
      setContextMenu(null);
    });

    map.current = m;

    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // Update routes on map
  useEffect(() => {
    if (!map.current || !isLoaded || routes.length === 0) return;

    const m = map.current;

    // Add source and layers for routes
    routes.forEach((route, idx) => {
      const sourceId = `route-${route.id}`;
      const layerId = `layer-${route.id}`;
      
      if (m.getSource(sourceId)) {
        (m.getSource(sourceId) as mapboxgl.GeoJSONSource).setData({
          type: 'Feature',
          properties: {},
          geometry: route.geometry
        });
      } else {
        m.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: route.geometry
          }
        });

        m.addLayer({
          id: layerId,
          type: 'line',
          source: sourceId,
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': route.id === selectedRouteId ? '#ea580c' : '#475569',
            'line-width': route.id === selectedRouteId ? 10 : 5,
            'line-opacity': route.id === selectedRouteId ? 1 : 0.7
          }
        });

        // Click handler for route selection
        m.on('click', layerId, () => {
          onRouteSelect(route.id);
        });

        m.on('mouseenter', layerId, () => {
          m.getCanvas().style.cursor = 'pointer';
        });

        m.on('mouseleave', layerId, () => {
          m.getCanvas().style.cursor = '';
        });
      }

      // Ensure selected route is on top
      if (route.id === selectedRouteId && m.getLayer(layerId)) {
        m.moveLayer(layerId);
      }
    });

    // Update colors for all layers
    routes.forEach(route => {
      const layerId = `layer-${route.id}`;
      if (m.getLayer(layerId)) {
        m.setPaintProperty(layerId, 'line-color', route.id === selectedRouteId ? '#ea580c' : '#475569');
        m.setPaintProperty(layerId, 'line-width', route.id === selectedRouteId ? 10 : 5);
        m.setPaintProperty(layerId, 'line-opacity', route.id === selectedRouteId ? 1 : 0.7);
      }
    });
  }, [routes, selectedRouteId, isLoaded]);

  // Separate effect for fitting bounds to avoid jumping on selection
  useEffect(() => {
    if (!map.current || !isLoaded || routes.length === 0) return;
    const m = map.current;

    const bounds = new mapboxgl.LngLatBounds();
    routes.forEach(route => {
      route.geometry.coordinates.forEach((coord: [number, number]) => {
        bounds.extend(coord);
      });
    });
    m.fitBounds(bounds, { padding: 100, duration: 1000 });
  }, [routes, isLoaded]);

  // Update markers
  useEffect(() => {
    if (!map.current || !isLoaded) return;

    // Clear old markers
    markers.current.forEach(m => m.remove());
    markers.current = [];

    // Add highlight markers
    highlights.forEach(h => {
      const el = document.createElement('div');
      el.className = 'marker-doodle';
      
      const iconMap = {
        restaurant: <Utensils className="w-4 h-4 text-white" />,
        cafe: <Coffee className="w-4 h-4 text-white" />,
        viewpoint: <Eye className="w-4 h-4 text-white" />,
        gas_station: <Fuel className="w-4 h-4 text-white" />
      };

      const colorMap = {
        restaurant: 'bg-orange-500',
        cafe: 'bg-amber-900',
        viewpoint: 'bg-blue-500',
        gas_station: 'bg-slate-700'
      };

      el.innerHTML = renderToStaticMarkup(
        <div className={`w-8 h-8 ${colorMap[h.type]} rounded-full flex items-center justify-center shadow-lg border-2 border-white transform hover:scale-110 transition-transform cursor-pointer`}>
          {iconMap[h.type]}
        </div>
      );

      const marker = new mapboxgl.Marker(el)
        .setLngLat(h.coordinates)
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`
          <div class="p-2">
            <h3 class="font-bold text-sm">${h.name}</h3>
            <p class="text-xs text-slate-600">${h.description}</p>
          </div>
        `))
        .addTo(map.current!);
      
      markers.current.push(marker);
    });

    // Add start/end markers from routes if available
    if (routes.length > 0) {
      const firstRoute = routes[0];
      const startCoord = firstRoute.geometry.coordinates[0];
      const endCoord = firstRoute.geometry.coordinates[firstRoute.geometry.coordinates.length - 1];

      // Start Marker
      const startEl = document.createElement('div');
      startEl.innerHTML = renderToStaticMarkup(
        <div className="w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center shadow-xl border-4 border-white transform -rotate-12">
          <MapPin className="text-white w-6 h-6" />
        </div>
      );
      const startMarker = new mapboxgl.Marker(startEl).setLngLat(startCoord).addTo(map.current!);
      markers.current.push(startMarker);

      // End Marker
      const endEl = document.createElement('div');
      endEl.innerHTML = renderToStaticMarkup(
        <div className="w-10 h-10 bg-red-500 rounded-2xl flex items-center justify-center shadow-xl border-4 border-white transform rotate-12">
          <MapPin className="text-white w-6 h-6" />
        </div>
      );
      const endMarker = new mapboxgl.Marker(endEl).setLngLat(endCoord).addTo(map.current!);
      markers.current.push(endMarker);
    }

  }, [highlights, routes]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="absolute bg-white border border-slate-200 rounded-xl shadow-2xl py-2 z-[100] min-w-[180px] overflow-hidden"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button 
            onClick={() => {
              onSetPoint('start', null, contextMenu.lng, contextMenu.lat);
              setContextMenu(null);
            }}
            className="w-full text-left px-4 py-2 text-sm hover:bg-orange-50 text-slate-700 flex items-center gap-2 transition-colors"
          >
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            Set as Starting Point
          </button>
          
          {Array.from({ length: waypointsCount }).map((_, i) => (
            <button 
              key={i}
              onClick={() => {
                onSetPoint('waypoint', i, contextMenu.lng, contextMenu.lat);
                setContextMenu(null);
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 text-slate-700 flex items-center gap-2 transition-colors"
            >
              <div className="w-2 h-2 bg-blue-400 rounded-full" />
              Set as Waypoint {i + 1}
            </button>
          ))}

          <button 
            onClick={() => {
              onSetPoint('waypoint', -1, contextMenu.lng, contextMenu.lat);
              setContextMenu(null);
            }}
            className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 text-slate-700 flex items-center gap-2 transition-colors border-t border-slate-50"
          >
            <Plus className="w-3 h-3 text-blue-400" />
            Add as New Waypoint
          </button>

          <button 
            onClick={() => {
              onSetPoint('end', null, contextMenu.lng, contextMenu.lat);
              setContextMenu(null);
            }}
            className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-slate-700 flex items-center gap-2 transition-colors border-t border-slate-50"
          >
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            Set as Destination
          </button>
        </div>
      )}

      {/* Doodle Overlay */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full border border-orange-100 shadow-sm flex items-center gap-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live Map View</span>
        </div>
      </div>
    </div>
  );
}

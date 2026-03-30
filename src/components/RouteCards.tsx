import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RouteOption } from '../types';
import { Star, TrendingUp, Map as MapIcon, Clock, Share2, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';

interface RouteCardsProps {
  routes: RouteOption[];
  selectedRouteId: string | null;
  onSelect: (id: string) => void;
}

export function RouteCards({ routes, selectedRouteId, onSelect }: RouteCardsProps) {
  if (routes.length === 0) return null;

  const handleExportToGoogleMaps = (route: RouteOption) => {
    const coords = route.geometry.coordinates;
    const origin = `${coords[0][1]},${coords[0][0]}`;
    const destination = `${coords[coords.length - 1][1]},${coords[coords.length - 1][0]}`;
    
    const waypointStep = Math.floor(coords.length / 5);
    const waypoints = coords
      .filter((_: any, idx: number) => idx > 0 && idx < coords.length - 1 && idx % waypointStep === 0)
      .slice(0, 8)
      .map((c: any) => `${c[1]},${c[0]}`)
      .join('|');

    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
    window.open(url, '_blank');
  };

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 w-full max-w-4xl px-4 z-30">
      <div className="flex gap-2 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl shadow-xl border border-orange-100 overflow-x-auto no-scrollbar max-w-full">
        {routes.map((route, idx) => {
          const isSelected = route.id === selectedRouteId;
          const s = route.scorecard;

          return (
            <motion.button
              key={route.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onSelect(route.id)}
              className={cn(
                "flex flex-col items-start min-w-[180px] p-3 rounded-xl transition-all border-2 text-left",
                isSelected 
                  ? "bg-orange-50 border-orange-400 shadow-sm" 
                  : "bg-transparent border-transparent hover:bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-[9px] font-bold text-orange-500 uppercase tracking-widest">
                  {route.scorecard.funScore > 85 ? "Legendary" : idx === 0 ? "Fastest" : idx === 1 ? "Fun/Fastest" : "Alternative"}
                </span>
                <div className="flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 text-orange-600 fill-orange-600" />
                  <span className="text-[10px] font-bold text-orange-600">{s.funScore}</span>
                </div>
              </div>
              <h3 className={cn("text-xs font-bold truncate w-full mb-1", isSelected ? "text-orange-900" : "text-slate-700")}>
                {route.name}
              </h3>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-2.5 h-2.5" />
                  <span className="text-[10px] font-medium">{Math.floor(route.duration / 60)}m</span>
                </div>
                <div className="flex items-center gap-1 text-slate-400">
                  <TrendingUp className="w-2.5 h-2.5" />
                  <span className="text-[10px] font-medium">{s.turnCount}</span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {selectedRouteId && (
          <motion.div
            key={selectedRouteId}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-orange-100 flex items-center justify-between gap-6 w-full max-w-2xl"
          >
            <div className="flex items-center gap-6 flex-1">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Highlights</span>
                <div className="flex gap-2">
                  {routes.find(r => r.id === selectedRouteId)?.scorecard.highlights.slice(0, 2).map((h, i) => (
                    <span key={i} className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
                      {h.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="h-8 w-px bg-slate-100" />
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Turn Density</span>
                <span className="text-xs font-bold text-slate-700">
                  {routes.find(r => r.id === selectedRouteId)?.scorecard.turnDensity.toFixed(1)} <span className="text-[10px] font-normal text-slate-400">turns/km</span>
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => handleExportToGoogleMaps(routes.find(r => r.id === selectedRouteId)!)}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 hover:bg-slate-900 transition-colors shadow-lg shadow-slate-200"
              >
                <ExternalLink className="w-3 h-3" />
                Send to Phone
              </button>
              <button className="p-2 bg-orange-50 text-orange-600 rounded-xl hover:bg-orange-100 transition-colors">
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

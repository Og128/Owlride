import React, { useState } from 'react';
import { Search, Plus, Minus, MapPin, Navigation, Bird } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface SidebarProps {
  onSearch: (start: string, end: string, waypoints: string[]) => void;
  isLoading: boolean;
  startValue: string;
  endValue: string;
  waypointsValues: string[];
  setStartValue: (v: string) => void;
  setEndValue: (v: string) => void;
  setWaypointValue: (idx: number, v: string) => void;
  addWaypoint: () => void;
  removeWaypoint: (idx: number) => void;
}

const MAPBOX_TOKEN = process.env.MAPBOX_ACCESS_TOKEN || 'pk.eyJ1IjoiYWlzdHVkaW8iLCJhIjoiY204Z3N6Z3N6MGN6ZzJqcHh6Z3N6MGN6eiJ9.YWlzdHVkaW8';

export function Sidebar({ 
  onSearch, 
  isLoading, 
  startValue, 
  endValue, 
  waypointsValues,
  setStartValue,
  setEndValue,
  setWaypointValue,
  addWaypoint,
  removeWaypoint
}: SidebarProps) {
  const [suggestions, setSuggestions] = useState<{ [key: string]: any[] }>({});
  const [activeInput, setActiveInput] = useState<string | null>(null);

  const fetchSuggestions = async (query: string, key: string) => {
    if (query.length < 3) {
      setSuggestions(prev => ({ ...prev, [key]: [] }));
      return;
    }
    try {
      const resp = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&limit=5`);
      const data = await resp.json();
      setSuggestions(prev => ({ ...prev, [key]: data.features || [] }));
    } catch (e) {
      console.error("Suggestions error", e);
    }
  };

  const handleSelectSuggestion = (key: string, suggestion: any) => {
    if (key === 'start') setStartValue(suggestion.place_name);
    else if (key === 'end') setEndValue(suggestion.place_name);
    else {
      const idx = parseInt(key.split('-')[1]);
      setWaypointValue(idx, suggestion.place_name);
    }
    setSuggestions(prev => ({ ...prev, [key]: [] }));
    setActiveInput(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (startValue && endValue) {
      onSearch(startValue, endValue, waypointsValues.filter(w => w.trim() !== ''));
    }
  };

  return (
    <div className="w-80 h-full bg-white/80 backdrop-blur-md border-r border-orange-100 flex flex-col p-6 shadow-xl z-20 overflow-y-auto">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-12 h-12 bg-orange-400 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
          <Bird className="text-white w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight font-display">Owlride</h1>
          <p className="text-xs text-orange-500 font-medium uppercase tracking-widest">Fun-first Travel</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {/* Start Point */}
          <div className="relative">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block ml-1">Start Point</label>
            <div className="relative group">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-400 group-focus-within:text-orange-600 transition-colors" />
              <input
                type="text"
                value={startValue}
                onFocus={() => setActiveInput('start')}
                onChange={(e) => {
                  setStartValue(e.target.value);
                  fetchSuggestions(e.target.value, 'start');
                }}
                placeholder="Where are we starting?"
                className="w-full pl-10 pr-4 py-3 bg-orange-50/50 border-2 border-transparent focus:border-orange-200 focus:bg-white rounded-xl text-sm transition-all outline-none placeholder:text-slate-400"
              />
            </div>
            {activeInput === 'start' && suggestions['start']?.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-slate-100 rounded-xl shadow-xl mt-1 z-50 overflow-hidden">
                {suggestions['start'].map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectSuggestion('start', s)}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-orange-50 transition-colors border-b border-slate-50 last:border-none"
                  >
                    {s.place_name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Waypoints */}
          <AnimatePresence>
            {waypointsValues.map((wp, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="relative"
              >
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block ml-1">Waypoint {idx + 1}</label>
                <div className="relative group flex gap-2">
                  <div className="relative flex-1">
                    <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                    <input
                      type="text"
                      value={wp}
                      onFocus={() => setActiveInput(`wp-${idx}`)}
                      onChange={(e) => {
                        setWaypointValue(idx, e.target.value);
                        fetchSuggestions(e.target.value, `wp-${idx}`);
                      }}
                      placeholder="Add a stop..."
                      className="w-full pl-10 pr-4 py-3 bg-blue-50/50 border-2 border-transparent focus:border-blue-200 focus:bg-white rounded-xl text-sm transition-all outline-none"
                    />
                    {activeInput === `wp-${idx}` && suggestions[`wp-${idx}`]?.length > 0 && (
                      <div className="absolute top-full left-0 right-0 bg-white border border-slate-100 rounded-xl shadow-xl mt-1 z-50 overflow-hidden">
                        {suggestions[`wp-${idx}`].map((s, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSelectSuggestion(`wp-${idx}`, s)}
                            className="w-full text-left px-4 py-2 text-xs hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-none"
                          >
                            {s.place_name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeWaypoint(idx)}
                    className="p-3 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            type="button"
            onClick={addWaypoint}
            className="flex items-center gap-2 text-xs font-bold text-orange-500 hover:text-orange-600 transition-colors ml-1"
          >
            <Plus className="w-3 h-3" />
            Add Waypoint
          </button>

          {/* Destination */}
          <div className="relative">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block ml-1">Destination</label>
            <div className="relative group">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
              <input
                type="text"
                value={endValue}
                onFocus={() => setActiveInput('end')}
                onChange={(e) => {
                  setEndValue(e.target.value);
                  fetchSuggestions(e.target.value, 'end');
                }}
                placeholder="Where to?"
                className="w-full pl-10 pr-4 py-3 bg-red-50/50 border-2 border-transparent focus:border-red-200 focus:bg-white rounded-xl text-sm transition-all outline-none"
              />
            </div>
            {activeInput === 'end' && suggestions['end']?.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-slate-100 rounded-xl shadow-xl mt-1 z-50 overflow-hidden">
                {suggestions['end'].map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectSuggestion('end', s)}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-red-50 transition-colors border-b border-slate-50 last:border-none"
                  >
                    {s.place_name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !startValue || !endValue}
          className={cn(
            "w-full py-4 bg-slate-800 text-white rounded-2xl font-bold shadow-lg shadow-slate-200 flex items-center justify-center gap-2 transition-all active:scale-95",
            (isLoading || !startValue || !endValue) ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-900"
          )}
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Search className="w-5 h-5" />
              Find Fun Route
            </>
          )}
        </button>
      </form>

    </div>
  );
}

export interface Location {
  name: string;
  coordinates: [number, number]; // [lng, lat]
}

export interface Highlight {
  name: string;
  type: 'restaurant' | 'cafe' | 'viewpoint' | 'gas_station';
  coordinates: [number, number];
  description: string;
}

export interface RouteScorecard {
  funScore: number;
  turnCount: number;
  turnDensity: number; // turns per km
  highlights: Highlight[];
  detourFactor: number; // minutes added
  routeName: string;
  routeType: 'Normal' | 'Normal/Fun' | 'Fun' | 'Scenery';
}

export interface RouteOption {
  id: string;
  name: string;
  distance: number; // meters
  duration: number; // seconds
  geometry: any; // Mapbox geometry
  scorecard: RouteScorecard;
}

# 🦉 Owlride — Fun-First Travel

> *The journey is the destination.*

Owlride is a **desktop-first React application** that calculates fun-first travel itineraries, prioritising mountain passes, curvy roads, and scenic detours over highway efficiency.

---

## 🚀 Quick Start

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

---

## 📁 Project Structure

```
src/
├── App.jsx                        # Root component — wires everything together
├── index.js                       # React entry point
├── index.css                      # Tailwind base + global keyframe animations
│
├── components/
│   ├── OwlLogo.jsx                # Hand-drawn SVG owl mascot
│   ├── Sidebar.jsx                # Left panel: inputs, preferences, search CTA
│   ├── TopBar.jsx                 # Top bar: status, map style switcher
│   ├── MapArea.jsx                # Map wrapper + all floating overlays
│   ├── MapCanvas.jsx              # Canvas-rendered parchment doodle map
│   ├── RouteCardDeck.jsx          # Bottom panel: 3 route cards
│   ├── RouteCard.jsx              # Individual route comparison card
│   ├── ScorecardPanel.jsx         # Floating scorecard overlay (top-right)
│   ├── LoadingOverlay.jsx         # Owl loading animation with step tracker
│   ├── ScoreBar.jsx               # Animated horizontal score bar
│   ├── StarRating.jsx             # 5-star SVG rating
│   ├── Toast.jsx                  # Bottom toast notification
│   └── TopBar.jsx                 # Header bar
│
├── hooks/
│   ├── useRouteSearch.js          # All search logic — swap mock for Gemini here
│   └── useToast.js                # Toast state management
│
└── data/
    └── routes.js                  # Mock routes, places autocomplete, preferences
```

---

## 🔌 Connecting Real APIs

### Gemini AI
Open `src/hooks/useRouteSearch.js` and replace the `setTimeout` block with a real API call:

```js
const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.REACT_APP_GEMINI_API_KEY}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: `Generate 3 fun driving routes from "${origin}" to "${destination}".
                 Prioritize: mountain passes, curvy roads, scenic detours.
                 Return JSON with: name, tag, funScore, turnCount, turnDensity,
                 distKm, durationMins, detourMins, elevationM, roadType, stops[], geminiAnalysis`
        }]
      }]
    })
  }
);
const data = await response.json();
const result = JSON.parse(data.candidates[0].content.parts[0].text);
setRoutes(result.routes);
setSelectedId(result.routes[0].id);
```

Add your key to `.env`:
```
REACT_APP_GEMINI_API_KEY=your_key_here
```

### Mapbox GL JS
Replace `MapCanvas.jsx` with a Mapbox map:

```jsx
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN;

useEffect(() => {
  const map = new mapboxgl.Map({
    container: mapContainerRef.current,
    style: "mapbox://styles/mapbox/outdoors-v12", // Terrain style
    center: [-120, 37],
    zoom: 6,
  });
  // Draw routes as GeoJSON layers
  // Add custom doodle markers using mapboxgl.Marker with custom SVG elements
}, []);
```

### Google Maps
```jsx
import { GoogleMap, useJsApiLoader, Polyline, Marker } from "@react-google-maps/api";

const { isLoaded } = useJsApiLoader({
  googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_KEY,
});
```

---

## 🎯 Owlride Scoring System

The **Fun Score** is a weighted average calculated client-side — never by user ratings:

| Metric         | Weight | Description                              |
|----------------|--------|------------------------------------------|
| Turn Density   | 40%    | Turns per km (higher = more fun)         |
| Elevation Gain | 25%    | Total climb in metres                    |
| Scenic Stops   | 20%    | Number of viewpoints / cafés / gems      |
| Road Type      | 15%    | Mountain pass > coastal > rural > highway|

---

## 🛠️ Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| UI       | React 18 + Tailwind CSS 3           |
| Map      | Canvas API (swap for Mapbox/Google) |
| AI       | Gemini API (mock responses for now) |
| Fonts    | Caveat (hand-drawn) + Nunito (body) |
| Styling  | Inline styles + Tailwind utilities  |

---

## 🌿 Design Tokens

| Token      | Value     | Usage                    |
|------------|-----------|--------------------------|
| Terra      | `#C1440E` | Primary CTA, route 1     |
| Moss       | `#4A6741` | Start pin, route 2       |
| Bark       | `#5C3D1E` | Text, route 3            |
| Sand       | `#C8A96E` | Accents, owl feathers    |
| Cream      | `#FAF4E8` | Page background          |
| Parchment  | `#EAE0C8` | Map background           |
# Owlride

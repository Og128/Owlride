import { GoogleGenAI, Type } from "@google/genai";
import { RouteOption, RouteScorecard, Highlight } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface PivotPoint {
  name: string;
  coordinates: [number, number]; // [lng, lat]
  reason: string;
}

/**
 * Step 1: Strategic Pivot Discovery
 * Asks the AI for TWO distinct strategic waypoints that force different legendary 'Fun' routes.
 */
export async function getScenicPivotPoints(start: string, end: string): Promise<PivotPoint[]> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are a world-class motorcycle tour guide. 
    A rider is going from ${start} to ${end}.
    Your task is to identify TWO distinct strategic waypoints (mountain passes, famous twisty road sections, or scenic villages) that would force the navigation engine to choose "Legendary Fun Routes".
    
    CRITICAL CONSTRAINTS:
    1. The two points must be significantly different from each other to ensure the resulting routes are distinct (less than 50% overlap in road segments).
    2. Both points must NOT be on the fastest/standard highway route (less than 50% overlap with the main highway).
    3. Each point must be a valid alternative path between ${start} and ${end}.
    4. They should be roughly in the middle 50% of the journey.
    
    Return the result in JSON format as an array of two objects with:
    - name: The name of the place/road.
    - coordinates: [longitude, latitude]
    - reason: Why this forces a better riding experience.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              coordinates: { type: Type.ARRAY, items: { type: Type.NUMBER }, minItems: 2, maxItems: 2 },
              reason: { type: Type.STRING }
            },
            required: ["name", "coordinates", "reason"]
          },
          minItems: 2,
          maxItems: 2
        }
      }
    });

    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to get pivot points", e);
    return [];
  }
}

/**
 * Step 2: Route Analysis
 * Scores and describes the routes found by the engine.
 */
export async function analyzeRoute(
  start: string,
  end: string,
  waypoints: string[],
  routeData: { distance: number; duration: number; geometry: any; maneuvers?: string[] }
): Promise<RouteScorecard> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are the "Owlride Routing Consultant". 
    Analyze this MOTORBIKE route from ${start} to ${end} with waypoints: ${waypoints.join(", ")}.
    The route distance is ${routeData.distance / 1000} km and duration is ${routeData.duration / 60} minutes.
    
    Maneuver Summary (for accurate turn counting):
    ${routeData.maneuvers?.join(" | ") || "No detailed maneuvers provided."}

    Based on the maneuver data and the motorbike focus, calculate a "Fun Scorecard".
    
    CRITICAL MOTORBIKE CRITERIA:
    - Turn Count: Be extremely accurate. Use the maneuvers to count actual turns (left, right, sharp left, etc.). Riders LOVE turns.
    - Outlier Reward: If this route is longer but has significantly more turns or famous scenic sections, give it a massive Fun Score.
    - Highlight Quality: Suggest 3-5 curated stops (Restaurants, Cafes, Viewpoints, Museums) along this path. Focus on "banger" spots that a rider would appreciate.
    - Road Character: Identify if the road is a "mountain pass", "coastal twisty", or "rural scenic".
    
    1. Turn Count: Calculate the number of significant curves/turns based on maneuvers.
    2. Turn Density: Turns per km.
    3. Highlights: Suggest 3-5 curated stops.
    4. Detour Factor: Estimate how many extra minutes this route adds compared to a direct highway route.
    5. Fun Score: A weighted average (0-100) based on turns, scenery, and "rideability".
    6. Route Name: A creative name for this specific route (e.g. 'The Mountain Twist', 'The Coastal Curve').
    
    Return the result in JSON format.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          funScore: { type: Type.NUMBER },
          turnCount: { type: Type.INTEGER },
          turnDensity: { type: Type.NUMBER },
          highlights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["restaurant", "cafe", "viewpoint", "gas_station"] },
                coordinates: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "[lng, lat]" },
                description: { type: Type.STRING }
              },
              required: ["name", "type", "coordinates", "description"]
            }
          },
          detourFactor: { type: Type.NUMBER },
          routeName: { type: Type.STRING, description: "A creative name for this specific route (e.g. 'The Coastal Twist')" }
        },
        required: ["funScore", "turnCount", "turnDensity", "highlights", "detourFactor", "routeName"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      funScore: 75,
      turnCount: 42,
      turnDensity: 0.5,
      highlights: [],
      detourFactor: 15,
      routeName: "The Scenic Route"
    };
  }
}

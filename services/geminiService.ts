import { GoogleGenAI, Type } from "@google/genai";
import { VibeState, Artwork } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });

export const findHistoricalArtworks = async (vibe: VibeState): Promise<Artwork[]> => {
  const modelName = 'gemini-3-pro-preview'; 

  const prompt = `
    Find 4-6 REAL historical paintings or artworks that match this specific visual and emotional vibe.
        
    Interpret the vibe using established art-historical concepts, including:
    - Composition (symmetry vs dynamism, balance, spatial order)
    - Color theory (warm vs cool dominance, tonal range, contrast)
    - Movement and energy (static contemplation vs active motion)
    - Emotional affect (e.g., serenity, tension, melancholy, awe)
    - Typical characteristics of major art periods or movements
    
    User Vibe Context:
    - Subject/Idea: "${vibe.subject}"
    - Visual Logic: ${vibe.visualLogic.structure > 0.5 ? 'Structured' : 'Abstract'} (${(vibe.visualLogic.structure * 100).toFixed(0)}% structured), ${vibe.visualLogic.vibrancy > 0.5 ? 'Vibrant' : 'Muted'} (${(vibe.visualLogic.vibrancy * 100).toFixed(0)}% vibrant).
    - Meaning/State: ${vibe.meaningShape > 0.5 ? 'Static/Being' : 'Active/Happening'}.
    - Emotional Tone: Intensity ${vibe.emotionalTone.intensity.toFixed(1)}, Harmony ${vibe.emotionalTone.harmony.toFixed(1)}.

    Return a valid JSON array of objects with these fields: 
    title, artist, year, description, matchReason, palette (an array of 4-5 hex color codes representing the painting's atmosphere), sourceUrl (A Google Images search link for this specific painting).
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              artist: { type: Type.STRING },
              year: { type: Type.STRING },
              description: { type: Type.STRING },
              matchReason: { type: Type.STRING },
              palette: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "4-5 CSS hex color strings that represent the painting's visual vibe."
              },
              sourceUrl: { type: Type.STRING, description: "A search URL to see the painting on Google Images." },
            },
            required: ['title', 'artist', 'year', 'description', 'matchReason', 'palette', 'sourceUrl']
          }
        }
      }
    });

    const results = JSON.parse(response.text || '[]');
    return results;
  } catch (error) {
    console.error("Search Error:", error);
    throw error;
  }
};

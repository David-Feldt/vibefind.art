import { GoogleGenAI, Type } from "@google/genai";
import { VibeState, Artwork } from "../types";
import { fetchBraveImage } from "./braveImageService";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });

/**
 * Fetches Wikipedia data for an artwork
 * Returns Wikipedia page URL and image URL if found, null otherwise
 */
const fetchWikipediaData = async (title: string, artist: string): Promise<{
  wikipediaUrl: string | null;
  wikipediaImageUrl: string | null;
}> => {
  try {
    // Normalize title for Wikipedia URL format
    const normalizeTitle = (str: string) => {
      return str
        .trim()
        .replace(/\s+/g, '_')
        .replace(/"/g, '');
    };

    // Try multiple search strategies in order of preference
    const searchQueries = [
      normalizeTitle(title), // Direct title match (e.g., "Composition_VIII")
      `${normalizeTitle(title)}_(${normalizeTitle(artist)})`, // Title (Artist) format
      `${normalizeTitle(title)}_by_${normalizeTitle(artist)}`, // Title by Artist format
    ];

    for (const query of searchQueries) {
      try {
        const searchUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
        
        const response = await fetch(searchUrl, {
          headers: {
            'User-Agent': 'VibeFindArt/1.0 (https://vibefind.art)'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const wikipediaUrl = data.content_urls?.desktop?.page || null;
          const wikipediaImageUrl = data.thumbnail?.source || null;
          const extract = (data.extract || '').toLowerCase();
          const pageTitle = (data.title || '').toLowerCase();
          const titleLower = title.toLowerCase();

          // Basic check: if page title contains the artwork title, it's likely correct
          // Also check if extract mentions it's a painting/artwork
          const isLikelyArtwork = 
            pageTitle.includes(titleLower.split(' ')[0]) || // Title matches
            extract.includes('painting') ||
            extract.includes('artwork') ||
            extract.includes('canvas');

          // Only exclude if it's clearly an artist biography page
          const isArtistBio = extract.includes('was an artist') || 
                            extract.includes('was a painter') ||
                            (extract.includes('born') && extract.includes('died') && !extract.includes('painting'));

          // Return if we have a URL and it's likely an artwork (or at least not clearly an artist bio)
          if (wikipediaUrl && (isLikelyArtwork || !isArtistBio)) {
            return { wikipediaUrl, wikipediaImageUrl };
          }
        }
      } catch (err) {
        // Continue to next search query
        continue;
      }
    }

    // If all direct searches fail, return null (fallback to Google Images)
    return { wikipediaUrl: null, wikipediaImageUrl: null };
  } catch (error) {
    console.error("Wikipedia API error:", error);
    return { wikipediaUrl: null, wikipediaImageUrl: null };
  }
};

export const findHistoricalArtworks = async (vibe: VibeState): Promise<Artwork[]> => {
  const modelName = 'gemini-flash-latest'; // Gemini Flash 3.1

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

    const results: Artwork[] = JSON.parse(response.text || '[]');

    // Wikipedia tolerates concurrent requests, so fire those all at once.
    const wikipediaResults = await Promise.all(
      results.map((artwork) =>
        fetchWikipediaData(artwork.title, artwork.artist).catch((error) => {
          console.error(`Wikipedia enrich failed for ${artwork.title}:`, error);
          return { wikipediaUrl: null, wikipediaImageUrl: null };
        })
      )
    );

    // Brave's free tier rate-limits to ~1 request/second, so these MUST be
    // spaced out sequentially. Firing them concurrently makes Brave return 429
    // for all but one, and the proxy turns that into a null image — which is
    // why only one artwork used to get a real picture.
    const braveResults: Awaited<ReturnType<typeof fetchBraveImage>>[] = [];
    for (let i = 0; i < results.length; i++) {
      if (i > 0) await new Promise((r) => setTimeout(r, 1200));
      const braveImage = await fetchBraveImage(results[i].title, results[i].artist).catch(
        (error) => {
          console.error(`Brave enrich failed for ${results[i].title}:`, error);
          return { imageUrl: null, sourceUrl: null };
        }
      );
      braveResults.push(braveImage);
    }

    const enrichedResults = results.map((artwork, i) => {
      const braveImage = braveResults[i];
      const wikipediaData = wikipediaResults[i];

      // Prefer Brave's image, fall back to Wikipedia's thumbnail.
      const imageUrl =
        braveImage.imageUrl || wikipediaData.wikipediaImageUrl || undefined;

      return {
        ...artwork,
        imageUrl,
        wikipediaUrl: wikipediaData.wikipediaUrl || undefined,
        wikipediaImageUrl: wikipediaData.wikipediaImageUrl || undefined,
        // Link priority: Wikipedia page > Brave source page > Google Images
        sourceUrl:
          wikipediaData.wikipediaUrl || braveImage.sourceUrl || artwork.sourceUrl,
      };
    });

    return enrichedResults;
  } catch (error) {
    console.error("Search Error:", error);
    throw error;
  }
};

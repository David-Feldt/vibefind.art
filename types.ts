export interface VibeState {
  subject: string;
  visualLogic: {
    structure: number; // 0 = Abstract, 1 = Structure
    vibrancy: number; // 0 = Muted, 1 = Vibrant
  };
  meaningShape: number; // 0 to 1
  emotionalTone: {
    intensity: number;
    harmony: number;
  };
}

export interface Artwork {
  title: string;
  artist: string;
  year: string;
  description: string;
  matchReason: string;
  palette: string[]; // Array of hex colors representing the painting
  sourceUrl: string; // Fallback URL (Google Images)
  imageUrl?: string; // Primary display image (Brave image search, falls back to Wikipedia)
  wikipediaUrl?: string; // Wikipedia page URL
  wikipediaImageUrl?: string; // Wikipedia image URL
  citations?: string[];
}

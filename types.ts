export interface VibeState {
  subject: string;
  visualLogic: {
    structure: number; // 0 = Abstract, 1 = Structure
    vibrancy: number; // 0 = Muted, 1 = Vibrant
  };
  meaningShape: number; // 0 = Something Happening, 1 = Something Being
  emotionalTone: {
    intensity: number; // 0 = Calm, 1 = Intense
    harmony: number; // 0 = Harmonious, 1 = Unsettling
  };
}

/** What the host model (Claude / ChatGPT) supplies to `show_artworks`. */
export interface ArtworkPick {
  title: string;
  artist: string;
  year: string;
  description: string;
  matchReason: string;
  palette: string[]; // 4-5 hex colors representing the painting's atmosphere
}

/** An ArtworkPick after server-side enrichment (images + links). */
export interface Artwork extends ArtworkPick {
  imageUrl?: string; // Proxied through /api/img so the widget CSP allows it
  fallbackImageUrl?: string; // Wikipedia thumbnail, tried if imageUrl fails to load
  sourceUrl: string; // Wikipedia page > Brave source page > Google Images search
  wikipediaUrl?: string;
  verified: boolean; // A matching Wikipedia page was found (the work very likely exists)
}

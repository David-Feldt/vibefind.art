export interface VibeState {
  subject: string;
  visualLogic: {
    colorWeight: number;
    structureWeight: number;
    abstractionWeight: number;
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
  sourceUrl: string;
  citations?: string[];
}

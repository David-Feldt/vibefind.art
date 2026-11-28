import type { VibeState } from '../types';

const pct = (n: number) => `${Math.round(n * 100)}%`;

/**
 * Translate the four-stage vibe into the prompt the host model (Claude /
 * ChatGPT) receives when the user finishes the picker. This replaces the
 * prompt that used to be sent to Gemini.
 */
export const describeVibe = (vibe: VibeState): string => {
  const { visualLogic: v, emotionalTone: e } = vibe;
  return [
    `Find 4-6 REAL historical paintings or artworks that match my vibe:`,
    ``,
    `- Concept: "${vibe.subject}"`,
    `- Visual logic: ${v.structure > 0.5 ? 'structured' : 'abstract'} (${pct(v.structure)} structured), ${v.vibrancy > 0.5 ? 'vibrant' : 'muted'} (${pct(v.vibrancy)} vibrant)`,
    `- Meaning: ${vibe.meaningShape > 0.5 ? 'a state — something being' : 'an action — something happening'} (${pct(vibe.meaningShape)} toward "being")`,
    `- Emotional tone: ${e.intensity > 0.5 ? 'intense' : 'calm'} (${pct(e.intensity)} intensity), ${e.harmony > 0.5 ? 'unsettling' : 'harmonious'} (${pct(e.harmony)} toward unsettling)`,
    ``,
    `Interpret this with art-historical concepts (composition, color theory, movement and energy, emotional affect, characteristics of periods and movements), then show the picks with the Vibe Find show_artworks tool.`,
  ].join('\n');
};

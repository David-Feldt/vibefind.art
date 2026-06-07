/**
 * Brave Image Search (client side).
 *
 * Calls the same-origin /api/brave-image serverless proxy rather than Brave
 * directly, so the API key stays server-side and CORS never blocks the request.
 * See api/brave-image.ts. Locally this requires `vercel dev` (plain `vite`
 * dev does not run the function — the call will 404 and fall back gracefully).
 */
export interface BraveImageResult {
  imageUrl: string | null;   // direct image src
  sourceUrl: string | null;  // page where the image was found
}

export const fetchBraveImage = async (
  title: string,
  artist: string
): Promise<BraveImageResult> => {
  try {
    const params = new URLSearchParams({ title, artist });
    const response = await fetch(`/api/brave-image?${params.toString()}`);

    if (!response.ok) {
      return { imageUrl: null, sourceUrl: null };
    }

    const data = await response.json();
    return {
      imageUrl: data?.imageUrl ?? null,
      sourceUrl: data?.sourceUrl ?? null,
    };
  } catch (error) {
    console.error("Brave image fetch error:", error);
    return { imageUrl: null, sourceUrl: null };
  }
};

/**
 * Vercel serverless function — proxies Brave Image Search.
 *
 * Keeps BRAVE_API_KEY server-side (never shipped to the browser) and sidesteps
 * Brave's lack of CORS headers, since the browser only ever talks to this
 * same-origin endpoint.
 *
 * Client calls: /api/brave-image?title=...&artist=...
 * Set BRAVE_API_KEY in the Vercel project env (and .env.local for `vercel dev`).
 *
 * Runs on the Edge runtime so the web-standard (Request) => Response signature
 * below is honored. Without this, Vercel treats the file as a Node.js function
 * with an (req, res) signature, ignores the returned Response, and the request
 * hangs until it times out.
 */
export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  const json = (body: unknown, status = 200, cache = false) =>
    new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json",
        ...(cache ? { "Cache-Control": "public, max-age=86400" } : {}),
      },
    });

  const apiKey = process.env.BRAVE_API_KEY;
  if (!apiKey) {
    return json({ imageUrl: null, sourceUrl: null, error: "BRAVE_API_KEY not set" }, 500);
  }

  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "").trim();
  const artist = (searchParams.get("artist") || "").trim();
  const query = `${title} ${artist} painting`.trim();

  if (!title && !artist) {
    return json({ imageUrl: null, sourceUrl: null }, 400);
  }

  try {
    const url =
      `https://api.search.brave.com/res/v1/images/search` +
      `?q=${encodeURIComponent(query)}&count=1&safesearch=strict`;

    const braveRes = await fetch(url, {
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip",
        "X-Subscription-Token": apiKey,
      },
    });

    if (!braveRes.ok) {
      // Don't fail the page — let the client fall back to Wikipedia/gradient.
      return json({ imageUrl: null, sourceUrl: null });
    }

    const data = await braveRes.json();
    const first = data?.results?.[0];
    const imageUrl = first?.properties?.url || first?.thumbnail?.src || null;
    const sourceUrl = first?.url || null;

    return json({ imageUrl, sourceUrl }, 200, true);
  } catch (error) {
    console.error("Brave proxy error:", error);
    return json({ imageUrl: null, sourceUrl: null });
  }
}

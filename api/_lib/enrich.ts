/**
 * Server-side artwork enrichment for the MCP `show_artworks` tool.
 *
 * Takes the artworks the host model picked and attaches a real image and a
 * source link. Fallback chains (same as the old client pipeline):
 *   imageUrl  = Brave image -> Wikipedia thumbnail -> undefined (widget shows palette gradient)
 *   sourceUrl = Wikipedia page -> Brave source page -> Google Images search
 *
 * Every image URL is rewritten to go through /api/img, because the widget runs
 * under a strict CSP that only allows images from our own origin.
 */
import type { Artwork, ArtworkPick } from '../../types';

interface WikiHit { wikipediaUrl: string | null; wikipediaImageUrl: string | null }
interface BraveHit { imageUrl: string | null; sourceUrl: string | null }

const UA = 'VibeFindArt/1.0 (https://vibefind.art)';

// Per-instance cache. Survives across requests on a warm function instance,
// which cuts repeat Brave calls (and its ~1 req/s free-tier limit).
const cache = new Map<string, { wiki: WikiHit; brave: BraveHit }>();
const MAX_CACHE = 500;

const fetchWikipedia = async (title: string, artist: string): Promise<WikiHit> => {
  const norm = (s: string) => s.trim().replace(/\s+/g, '_').replace(/"/g, '');
  const queries = [norm(title), `${norm(title)}_(${norm(artist)})`, `${norm(title)}_by_${norm(artist)}`];

  for (const q of queries) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`,
        { headers: { 'User-Agent': UA } }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const wikipediaUrl: string | null = data.content_urls?.desktop?.page || null;
      const wikipediaImageUrl: string | null = data.thumbnail?.source || null;
      const extract = (data.extract || '').toLowerCase();
      const pageTitle = (data.title || '').toLowerCase();

      const isLikelyArtwork =
        pageTitle.includes(title.toLowerCase().split(' ')[0]) ||
        extract.includes('painting') || extract.includes('artwork') || extract.includes('canvas');
      const isArtistBio =
        extract.includes('was an artist') || extract.includes('was a painter') ||
        (extract.includes('born') && extract.includes('died') && !extract.includes('painting'));

      if (wikipediaUrl && (isLikelyArtwork || !isArtistBio)) return { wikipediaUrl, wikipediaImageUrl };
    } catch {
      // try the next title form
    }
  }
  return { wikipediaUrl: null, wikipediaImageUrl: null };
};

const fetchBrave = async (title: string, artist: string): Promise<BraveHit> => {
  const apiKey = process.env.BRAVE_API_KEY;
  if (!apiKey) return { imageUrl: null, sourceUrl: null };
  try {
    const q = `${title} ${artist} painting`.trim();
    const res = await fetch(
      `https://api.search.brave.com/res/v1/images/search?q=${encodeURIComponent(q)}&count=1&safesearch=strict`,
      { headers: { Accept: 'application/json', 'X-Subscription-Token': apiKey } }
    );
    if (!res.ok) return { imageUrl: null, sourceUrl: null };
    const data = await res.json();
    const first = data?.results?.[0];
    // Brave always returns *something*. Only trust it if the hit mentions the
    // artist's surname or a significant title word — otherwise a made-up or
    // obscure title gets a picture of some other painting.
    const haystack = `${first?.title ?? ''} ${first?.url ?? ''} ${first?.properties?.url ?? ''}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
    const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const surname = fold(artist.trim().split(/\s+/).pop() || '');
    const generic = new Set(['painting', 'paintings', 'portrait', 'landscape', 'study', 'untitled', 'with', 'from', 'the']);
    const titleWords = fold(title).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !generic.has(w));
    const titleHits = titleWords.filter((w) => haystack.includes(w)).length;
    const relevant =
      (surname.length > 2 && haystack.includes(surname)) ||
      (titleWords.length > 0 && titleHits >= Math.min(2, titleWords.length));
    if (!first || !relevant) return { imageUrl: null, sourceUrl: null };
    return {
      imageUrl: first?.properties?.url || first?.thumbnail?.src || null,
      sourceUrl: first?.url || null,
    };
  } catch {
    return { imageUrl: null, sourceUrl: null };
  }
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const enrichArtworks = async (picks: ArtworkPick[], baseUrl: string): Promise<Artwork[]> => {
  const key = (p: ArtworkPick) => `${p.title}|${p.artist}`.toLowerCase();

  // Wikipedia tolerates concurrency — fire all uncached lookups at once.
  const wikiResults = await Promise.all(
    picks.map((p) => cache.get(key(p))?.wiki ?? fetchWikipedia(p.title, p.artist))
  );

  // Brave's free tier allows ~1 request/second, so uncached lookups MUST be
  // sequential with a gap. Concurrent calls get 429'd.
  const braveResults: BraveHit[] = [];
  let firstBrave = true;
  for (const p of picks) {
    const cached = cache.get(key(p))?.brave;
    if (cached) { braveResults.push(cached); continue; }
    if (!firstBrave) await sleep(1200);
    firstBrave = false;
    braveResults.push(await fetchBrave(p.title, p.artist));
  }

  const proxied = (url: string | null) =>
    url ? `${baseUrl}/api/img?u=${encodeURIComponent(url)}` : undefined;

  return picks.map((p, i) => {
    const wiki = wikiResults[i];
    const brave = braveResults[i];
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value!);
    cache.set(key(p), { wiki, brave });

    return {
      ...p,
      palette: (p.palette || []).filter((c) => /^#[0-9a-f]{3,8}$/i.test(c)).slice(0, 6),
      imageUrl: proxied(brave.imageUrl || wiki.wikipediaImageUrl),
      fallbackImageUrl: brave.imageUrl ? proxied(wiki.wikipediaImageUrl) : undefined,
      wikipediaUrl: wiki.wikipediaUrl || undefined,
      sourceUrl:
        wiki.wikipediaUrl ||
        brave.sourceUrl ||
        `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${p.title} ${p.artist}`)}`,
      verified: !!wiki.wikipediaUrl,
    };
  });
};

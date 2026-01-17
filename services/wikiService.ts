/**
 * Wikimedia Commons painting image lookup.
 *
 * Notes:
 * - Requires Node 18+ (global fetch).
 * - Returns the first matching image URL from Wikimedia Commons.
 */

export type CommonsImageResult = {
  fileTitle: string;
  imageUrl: string;
  thumbUrl?: string;
};

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

export async function fetchPaintingImage(
  artist: string,
  title: string,
  year?: number,
  thumbWidth?: number
): Promise<CommonsImageResult | null> {
    const queries = buildQueries(artist, title, year);
  
    for (const q of queries) {
      const url = buildCommonsUrl(q, thumbWidth);
      const res = await fetch(url);
      if (!res.ok) continue;
  
      const data = await res.json();
      const pages = data?.query?.pages;
      if (!pages) continue;
      
      // Check all results, return first valid one
      for (const page of Object.values(pages) as any[]) {
        if (!page?.imageinfo?.length) continue;
        const info = page.imageinfo[0];
        return {
          fileTitle: page.title,
          imageUrl: info.url,
          thumbUrl: info.thumburl,
        };
      }
    }
  
    return null;
  }
  
  /* ---------------- helpers ---------------- */
  
function buildQueries(artist: string, title: string, year?: number): string[] {
    const a = normalize(artist);
    const t = normalize(title);
  
    const queries = [
      `${a} "${t}" ${year ?? ""}`.trim(),
      `"${t}" ${a}`,
      `"${t}" painting ${a}`,
      `"${t}"`,
    ];
  
    return Array.from(new Set(queries));
  }
  
function buildCommonsUrl(query: string, thumbWidth?: number): string {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: query,
      gsrlimit: "5",
      gsrnamespace: "6", // File namespace
      prop: "imageinfo",
      iiprop: thumbWidth ? "url|thumburl" : "url",
      format: "json",
      origin: "*",
    });
  
    if (thumbWidth) {
      params.set("iiurlwidth", String(thumbWidth));
    }
  
    return `${COMMONS_API}?${params.toString()}`;
  }
  
function extractFirstPage(data: any): any | null {
    const pages = data?.query?.pages;
    if (!pages) return null;
    const firstKey = Object.keys(pages)[0];
    return pages[firstKey] ?? null;
  }
  
function normalize(s: string): string {
    return s
      .replace(/[""]/g, '"')
      .replace(/[']/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }
  
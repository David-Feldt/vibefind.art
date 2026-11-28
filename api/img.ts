/**
 * Same-origin image proxy for the MCP App widget.
 *
 * The widget runs in a sandboxed iframe inside Claude / ChatGPT with a strict
 * CSP: images may only load from origins declared in the resource's
 * `_meta.ui.csp.resourceDomains`. Brave returns images from arbitrary hosts, so
 * enrich.ts rewrites every image URL to /api/img?u=<url> and we declare just
 * our own origin.
 *
 * Guards: https only, no IP-literal / localhost hosts, image content types
 * only, 10 MB cap. Edge runtime (web-standard Request => Response; see the
 * note in CLAUDE.md about why the edge config is required).
 */
export const config = { runtime: 'edge' };

const MAX_BYTES = 10 * 1024 * 1024;

export default async function handler(req: Request): Promise<Response> {
  const raw = new URL(req.url).searchParams.get('u');
  let target: URL;
  try {
    target = new URL(raw || '');
  } catch {
    return new Response('Bad url', { status: 400 });
  }

  const host = target.hostname;
  const isIpOrLocal =
    host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') ||
    /^[\d.]+$/.test(host) || host.includes(':') || host.startsWith('[');
  if (target.protocol !== 'https:' || isIpOrLocal) {
    return new Response('Forbidden', { status: 403 });
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: { 'User-Agent': 'VibeFindArt/1.0 (https://vibefind.art)', Accept: 'image/*' },
      redirect: 'follow',
    });
    const type = upstream.headers.get('content-type') || '';
    const length = Number(upstream.headers.get('content-length') || 0);
    if (!upstream.ok || !type.startsWith('image/') || type.includes('svg') || length > MAX_BYTES) {
      return new Response('Not an image', { status: 502 });
    }
    return new Response(upstream.body, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=86400, s-maxage=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Fetch failed', { status: 502 });
  }
}

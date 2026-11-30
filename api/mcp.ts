/**
 * Vibe Find Art — MCP server (an "MCP App" for Claude and ChatGPT).
 *
 * Users add https://vibefind.art/api/mcp as a connector. The host model does
 * all the reasoning (on the user's own plan); this server only:
 *   - serves the interactive widget (the 4-stage vibe picker + results gallery)
 *   - enriches the model's artwork picks with real images and links
 *
 * Tools:
 *   open_vibe_finder  -> shows the picker widget. When the user finishes, the
 *                        widget posts their vibe into the chat as a message.
 *   show_artworks     -> the model passes 4-6 artworks; we add images/links and
 *                        the widget renders the gallery.
 *
 * Runs on the Node.js runtime (NOT edge): the MCP SDK's Node shim uses ajv,
 * which needs eval. Vercel's Node runtime supports web-standard named method
 * exports (GET/POST/DELETE taking a Request), which is what we use below.
 * Stateless: a fresh server + transport per request, no session ids.
 */
import { McpServer, WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/server';
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
import { enrichArtworks } from './_lib/enrich.js';
import { WIDGET_HTML } from './_lib/widget-html.generated.js';

// Bump the version suffix whenever the widget changes, so hosts that cache
// resources by URI pick up the new HTML.
const WIDGET_URI = 'ui://vibefind/widget-v1.html';

const artworkSchema = z.object({
  title: z.string().describe('Exact title as it appears on Wikipedia / museum records'),
  artist: z.string(),
  year: z.string(),
  description: z.string().describe('1-2 sentences about the work'),
  matchReason: z.string().describe("Why it matches the user's vibe, in art-historical terms"),
  palette: z.array(z.string()).describe("4-5 hex colors (#RRGGBB) evoking the painting's atmosphere"),
});

const createServer = (baseUrl: string) => {
  const server = new McpServer({ name: 'vibe-find-art', version: '1.0.0' });

  registerAppTool(
    server,
    'open_vibe_finder',
    {
      title: 'Open Vibe Find',
      description:
        'Opens the Vibe Find picker: an interactive widget where the user describes a concept and places ' +
        'it on visual (abstract↔structured, muted↔vibrant), meaning (action↔state) and emotional ' +
        '(calm↔intense, harmonious↔unsettling) scales. Use when the user wants to find artworks by vibe, ' +
        'mood or aesthetic, or asks for Vibe Find. When they finish, their vibe arrives as a chat message; ' +
        'then pick 4-6 real artworks and call show_artworks.',
      inputSchema: {
        subject: z.string().optional().describe('Concept to pre-fill, if the user already mentioned one'),
      },
      annotations: { readOnlyHint: true },
      _meta: { ui: { resourceUri: WIDGET_URI } },
    },
    async ({ subject }) => ({
      content: [{ type: 'text', text: 'The Vibe Find picker is open. Wait for the user to finish it — their vibe will arrive as a message.' }],
      structuredContent: { view: 'picker', subject: subject ?? '' },
    })
  );

  registerAppTool(
    server,
    'show_artworks',
    {
      title: 'Show artworks',
      description:
        'Displays artworks in the Vibe Find gallery with real images, color palettes and source links. ' +
        'Pass 4-6 REAL, existing historical artworks (no invented works) that match the user\'s vibe. ' +
        'Use well-known exact titles so images can be found. Works whether the vibe came from the picker ' +
        'or was described in plain text.',
      inputSchema: {
        artworks: z.array(artworkSchema).min(1).max(8),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
      _meta: { ui: { resourceUri: WIDGET_URI } },
    },
    async ({ artworks }) => {
      const enriched = await enrichArtworks(artworks, baseUrl);
      const unverified = enriched.filter((a) => !a.verified).map((a) => `"${a.title}"`);
      const summary =
        `Showing ${enriched.length} artworks in the gallery: ` +
        enriched.map((a) => `"${a.title}" (${a.artist}, ${a.year})`).join('; ') + '.' +
        (unverified.length
          ? ` No Wikipedia page was found for ${unverified.join(', ')} — double-check these exist or offer alternatives.`
          : '');
      return {
        content: [{ type: 'text', text: summary }],
        structuredContent: { view: 'results', artworks: enriched },
      };
    }
  );

  registerAppResource(
    server,
    'Vibe Find widget',
    WIDGET_URI,
    { mimeType: RESOURCE_MIME_TYPE, description: 'Vibe picker and artwork gallery' },
    async () => ({
      contents: [
        {
          uri: WIDGET_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: WIDGET_HTML,
          _meta: {
            ui: {
              prefersBorder: false,
              csp: {
                // Our origin: artwork images arrive via the /api/img proxy.
                resourceDomains: [baseUrl, 'https://fonts.googleapis.com', 'https://fonts.gstatic.com'],
              },
            },
          },
        },
      ],
    })
  );

  return server;
};

const baseUrlFor = (req: Request) => {
  if (process.env.PUBLIC_BASE_URL) return process.env.PUBLIC_BASE_URL.replace(/\/$/, '');
  const url = new URL(req.url);
  const host = req.headers.get('x-forwarded-host') || url.host;
  const proto = req.headers.get('x-forwarded-proto') || url.protocol.replace(':', '');
  return `${proto}://${host}`;
};

const handle = async (req: Request): Promise<Response> => {
  // The SDK 406s any POST whose Accept header doesn't list BOTH
  // application/json and text/event-stream. Some hosts (ChatGPT) send only
  // one, and then surface the failure as an OAuth error. We always answer
  // with plain JSON (enableJsonResponse), so accept whatever the client sends.
  // Build a fresh Request: on Vercel's runtime `new Request(req, { headers })`
  // keeps the original Accept header.
  const headers = new Headers(req.headers);
  headers.set('accept', 'application/json, text/event-stream');
  const normalized = new Request(req.url, { method: req.method, headers, body: await req.text() });

  const server = createServer(baseUrlFor(req));
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(normalized);
};

// Stateless server: there is no server-initiated SSE stream or session to
// delete. 405 tells clients to just use POST (an open GET stream would hang
// until the function timeout).
const methodNotAllowed = () =>
  new Response(
    JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed.' }, id: null }),
    { status: 405, headers: { Allow: 'POST', 'Content-Type': 'application/json' } },
  );

export const GET = methodNotAllowed;
export const POST = handle;
export const DELETE = methodNotAllowed;

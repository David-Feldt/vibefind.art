# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

> **Deprecated (2026-11-30):** the MCP app is no longer hosted. Vercel deploys only the static landing page (`App.tsx`, screenshots in `public/screenshots/`) to vibefind.art.d5f.ca; `api/` is excluded via `.vercelignore` and `vercel.json` builds with `vite build` only. To revive the app, restore the old `vercel.json` (build: `npm run build`, `functions` for `api/mcp.ts`) and delete `.vercelignore`.

Vibe Find Art (vibefind.art) — an **MCP App** for Claude and ChatGPT that translates a user's visual "vibe" into real historical artwork recommendations. The host model (Claude / ChatGPT, on the user's own plan) does all the reasoning; this repo has **no LLM API key and no AI calls**. Deployed on Vercel.

- `vibefind.art/` — a static landing page ("front door") with the connector URL and setup steps. It has no app functionality.
- `vibefind.art/api/mcp` — the MCP server users add as a connector.

## Commands

```bash
npm install
npm run build          # build:widget (widget -> api/_lib/widget-html.generated.ts) + landing page -> dist/
npm run build:widget   # rebuild ONLY the widget and re-embed it. Run after any change in widget/ or shared/
npm run dev            # landing page only (vite, :3000). Does NOT run api/ functions
vercel dev             # landing page + api/ functions (needed to hit /api/mcp and /api/img locally)
npx vite -c vite.widget.config.ts   # then open /preview.html — widget views with sample data, no MCP host needed
```

No test runner or linter. Typecheck with `npx tsc --noEmit`.

## Environment

- `BRAVE_API_KEY` — server-side only, read by `api/_lib/enrich.ts`. For `vercel dev` it must exist in the Vercel project's **Development** environment (`vercel env ls`), not just `.env.local`.
- `PUBLIC_BASE_URL` — optional. Overrides the origin used for `/api/img` image URLs and the widget CSP (default: derived from the request).

## Architecture

**MCP server** (`api/mcp.ts`) — stateless (`WebStandardStreamableHTTPServerTransport`, no session ids, JSON responses), a fresh `McpServer` per request. Runs on the **Node.js runtime** using web-standard named exports (`GET`/`POST`/`DELETE` taking a `Request`). Do NOT switch it to edge: the MCP SDK's Node shim uses ajv, which needs `eval`.

Tools (both linked to the same widget via `_meta.ui.resourceUri`):
- `open_vibe_finder` → widget shows the 4-stage picker. On finish, the widget calls `app.sendMessage(...)` with `describeVibe(vibe)` (`shared/vibe.ts`), so the vibe arrives in the chat as a user message and the model picks artworks.
- `show_artworks({ artworks })` → model-supplied picks are enriched (`api/_lib/enrich.ts`) and returned as `structuredContent: { view: 'results', artworks }`; the widget renders the gallery. Also used directly when the user describes a vibe in plain text.

**Widget** (`widget/`) — React app built by `vite.widget.config.ts` into ONE self-contained HTML file (`vite-plugin-singlefile`), then `scripts/embed-widget.mjs` writes it into `api/_lib/widget-html.generated.ts` (committed, so the function bundle never depends on build ordering). Served as resource `ui://vibefind/widget-vN.html` — **bump N when the widget changes** so hosts don't serve a cached copy. `WidgetApp.tsx` picks the view from the tool result's `structuredContent.view`. Uses `useApp` from `@modelcontextprotocol/ext-apps/react`; event handlers are registered in `onAppCreated` (must happen before connect).

**Widget constraints (host sandbox + CSP):**
- Tailwind is **compiled** (`@tailwindcss/vite`, `widget/widget.css`), not the CDN script — the CDN JIT doesn't run under the host CSP.
- External loads must be listed in the resource's `_meta.ui.csp.resourceDomains` (currently: our origin + Google Fonts). That's why every artwork image goes through **`/api/img`** (edge image proxy with https/IP/content-type guards) — Brave returns images from arbitrary hosts.
- Open links with `app.openLink`, not `target=_blank`. No `vh` units — the iframe auto-resizes to content height and `vh` creates a feedback loop.

**Enrichment** (`api/_lib/enrich.ts`): Wikipedia summary API in parallel (several title forms, rejects artist-bio pages) + Brave image search **sequentially with a 1.2s gap** (free tier ~1 req/s; concurrent calls get 429'd). A Brave hit is only accepted if it mentions the artist surname or ≥2 significant title words (otherwise made-up titles get some other painting's image). `imageUrl` = Brave → Wikipedia thumbnail; `fallbackImageUrl` = Wikipedia thumbnail when Brave was used (widget tries it on load error, then shows a palette gradient). `sourceUrl` = Wikipedia → Brave page → Google Images. `verified` = a Wikipedia page was found; unverified titles are called out in the text result so the model can correct itself. Results are cached per warm instance.

## Conventions & gotchas

- The **landing page** (`index.html`, `App.tsx`) still uses Tailwind via CDN + the `<style>` block in `index.html`. Palette: `#F5F5DC` cream, `#2C2C2C` near-black. `index.html` also has an importmap for no-build previews.
- `vercel.json` rewrites non-`/api`, non-asset routes to `index.html`, and gives `api/mcp.ts` a 60s `maxDuration` (6 sequential Brave lookups ≈ 8–10s).
- `_meta.ui.domain` is intentionally not set (only needed for OAuth / embedded sites in Claude; each host uses a different format).

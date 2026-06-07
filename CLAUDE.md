# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Vibe Find Art (vibefind.art) — a React + Vite single-page app that translates a user's visual "vibe" into real historical artwork recommendations via the Gemini API. Deployed on Vercel.

## Commands

```bash
npm install          # install deps
npm run dev          # vite dev server on :3000 (NOTE: does NOT run serverless functions)
vercel dev           # run the app AND api/ serverless functions together (needed for Brave images)
npm run build        # production build to dist/
npm run preview      # preview the production build
```

There is no test runner, linter, or typecheck script configured. `tsc` runs with `noEmit` only as part of the editor/IDE; Vite does not typecheck on build.

## Environment

Set in `.env.local` (and in the Vercel project env for production):

- `GEMINI_API_KEY` — exposed to the client (injected by Vite as `process.env.GEMINI_API_KEY` / `process.env.API_KEY`; see `vite.config.ts`).
- `BRAVE_API_KEY` — server-side ONLY. Read by `api/brave-image.ts`. Deliberately **not** exposed to the client. Do not add it to the Vite `define` block.

For local `vercel dev`, env vars come from the Vercel cloud project's **Development** environment (this repo is linked via `.vercel/`). `BRAVE_API_KEY` must exist in the **Development** environment specifically, or the Brave proxy returns `{"error":"BRAVE_API_KEY not set"}` even though `.env.local` has it. Check with `vercel env ls`.

## Architecture

**Four-stage vibe collection → one AI call → enriched results.** State lives in a single `VibeState` object in `App.tsx`, driven by `stage` (0–4):

- Stage 0 `SubjectInput`, 1 `TriangleField` (visualLogic: structure/vibrancy), 2 `MeaningSlider` (meaningShape), 3 `EmotionPlane` (emotionalTone), 4 `ArtworkResult`.
- On the final "Next", `App` calls `findHistoricalArtworks(vibe)` and advances to the results stage. There is no router — `stage` is the only navigation. `types.ts` defines `VibeState` and `Artwork` (the shared contract between the AI layer and the UI).

**AI + enrichment pipeline** (`services/geminiService.ts`) is the core of the app:

1. `findHistoricalArtworks` prompts `gemini-flash-latest` with the vibe translated into art-historical terms, using `googleSearch` grounding to get back 4–6 `Artwork` objects (title, artist, year, description, matchReason, palette hex array, sourceUrl). NOTE: `googleSearch` is **incompatible with `responseSchema`/`responseMimeType`** — setting them makes the model ignore them and return prose, which crashes `JSON.parse`. So the response is parsed defensively via `extractArtworks` (strips code fences, slices first `[` to last `]`) with a one-time retry. Do not re-add `responseSchema` alongside the search tool.
2. Each result is enriched **in parallel** with two independent image/data sources:
   - `fetchBraveImage` (`services/braveImageService.ts`) → calls the same-origin `/api/brave-image` proxy.
   - `fetchWikipediaData` (inline in `geminiService.ts`) → hits the Wikipedia REST summary API directly, trying several title-normalization strategies and heuristically rejecting artist-bio pages.
3. **Fallback chains** decide the final fields: `imageUrl` = Brave → Wikipedia thumbnail → undefined; `sourceUrl` = Wikipedia page → Brave source page → Gemini's Google Images link. Enrichment failures fall back to the raw artwork rather than throwing.

**Brave proxy** (`api/brave-image.ts`) is a Vercel **Edge** function (`export const config = { runtime: 'edge' }` — REQUIRED, because the handler uses the web-standard `(Request) => Response` signature; without the edge config Vercel treats it as a Node `(req, res)` function, ignores the returned Response, and the request hangs until timeout). It keeps `BRAVE_API_KEY` off the client and works around Brave's missing CORS headers — the browser only ever talks to this same-origin endpoint. It always degrades gracefully (returns null image rather than erroring) so a Brave failure never breaks the page.

**Brave rate limit:** the free tier allows ~1 request/second. `geminiService.ts` therefore fetches Brave images **sequentially with a ~1.2s gap** (Wikipedia lookups stay parallel). Do not switch the Brave enrichment back to `Promise.all` — concurrent calls get 429'd and all but one artwork falls back to the gradient.

Note: `services/wikiService.ts` exists but the active Wikipedia logic lives inline in `geminiService.ts`.

## Conventions & gotchas

- **Styling is Tailwind via CDN** (`<script src="https://cdn.tailwindcss.com">` in `index.html`) — there is no Tailwind config, PostCSS, or build step for CSS. Custom CSS (fonts, range slider, `animate-fade-in`) lives in the `<style>` block in `index.html`. Palette is hardcoded: `#F5F5DC` (cream bg), `#2C2C2C` (near-black text).
- **`index.html` also defines an importmap** pointing React/genai at esm.sh. This is for the no-build preview environment; the Vite build resolves the same packages from `node_modules`.
- The `@/*` path alias maps to the repo root (`tsconfig.json` + `vite.config.ts`).
- `vercel.json` rewrites all non-`/api`, non-asset routes to `index.html` (SPA fallback).
- Running plain `npm run dev` means `/api/brave-image` 404s and images fall back to Wikipedia — use `vercel dev` to exercise the full image pipeline locally.

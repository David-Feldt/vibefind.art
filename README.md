# Vibe Find Art

> **Deprecated.** The app is no longer hosted; [vibefind.art.d5f.ca](https://vibefind.art.d5f.ca) is a static page showing what it looked like. The code stays here for reference, and you can still run it yourself (see [Run it yourself](#run-it-yourself)).

Translate a visual "vibe" into real historical artwork recommendations, inside Claude and ChatGPT.

Vibe Find is an [MCP App](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp): an interactive picker and gallery that render inside the chat. The user's own Claude or ChatGPT plan picks the artworks; this server adds real images and sources. There is no LLM API key and no AI call on the server.

## How it worked

**1. Describe a concept**

![Concept step](public/screenshots/1-concept.png)

**2. Place it on visual scales: abstract ↔ structured, muted ↔ vibrant**

![Visual logic step](public/screenshots/2-visual-logic.png)

**3. Action or state?**

![Meaning step](public/screenshots/3-meaning.png)

**4. Emotional tone: calm ↔ intense, harmonious ↔ unsettling**

![Emotion step](public/screenshots/4-emotion.png)

**5. The model picks real artworks; the server finds images and Wikipedia sources**

![Gallery](public/screenshots/5-gallery.png)

## Why it was retired

MCP Apps can't trigger a model turn invisibly. When the user finished the picker, the widget had to post their vibe into the chat as a user message (`app.sendMessage`) so the model would pick artworks, which looked odd in the conversation. Asking for art in plain text worked well and needed no widget.

## Run it yourself

```bash
npm install
npm run build      # widget + landing page
vercel dev         # landing page + /api/mcp + /api/img
```

Then add `<your-deployment>/api/mcp` as a custom connector in Claude (no auth) or as a developer-mode app in ChatGPT (Authentication: **No Auth**), and ask *"Open Vibe Find"*.

Set `BRAVE_API_KEY` in the Vercel project env for image search; without it, images come from Wikipedia only. See `CLAUDE.md` for the architecture.

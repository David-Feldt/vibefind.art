# Vibe Find Art

Translate a visual "vibe" into real historical artwork recommendations, inside Claude and ChatGPT.

Vibe Find is an [MCP App](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp): an interactive picker and gallery that render inside the chat. The user's own Claude or ChatGPT plan picks the artworks; this server adds real images and sources.

## Use it

Add `https://vibefind.art/api/mcp` as a custom connector (Claude) or a developer-mode app (ChatGPT), then ask: *"Open Vibe Find"*.

## Develop

```bash
npm install
npm run build      # widget + landing page
vercel dev         # landing page + /api/mcp + /api/img
```

Set `BRAVE_API_KEY` in the Vercel project env (Development + Production). See `CLAUDE.md` for architecture.

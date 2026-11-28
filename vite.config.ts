import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Website (landing page) build. The MCP App widget has its own config:
// vite.widget.config.ts. No API keys are exposed to the client.
export default defineConfig({
  server: {
    // Honor the port vercel dev injects via $PORT; default to 3000 for plain `npm run dev`.
    port: Number(process.env.PORT) || 3000,
    host: '0.0.0.0',
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});

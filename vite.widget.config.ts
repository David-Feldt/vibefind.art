/**
 * Builds the MCP App widget (widget/) into ONE self-contained HTML file
 * (JS + CSS inlined), which the MCP server returns as a ui:// resource.
 * `npm run build:widget` then embeds it into api/_lib/widget-html.generated.ts.
 */
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  root: path.resolve(__dirname, 'widget'),
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    outDir: path.resolve(__dirname, 'dist-widget'),
    emptyOutDir: true,
  },
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const clientDir = path.dirname(fileURLToPath(import.meta.url));

/* The dev server must proxy /api to the port the backend really listens on.
   That port is defined once, in server/.env (PORT=...), so read it from there
   instead of hardcoding a number: changing the backend port then needs no
   second edit here (a stale proxy target is what produces ECONNREFUSED).
   Falls back to 4000, which is the backend's own default when PORT is unset. */
const backendPort = (): string => {
  try {
    const envPath = path.resolve(clientDir, '../server/.env');
    const text = fs.readFileSync(envPath, 'utf8');
    const line = text.split(/\r?\n/).find((row: string) => /^\s*PORT\s*=/.test(row));
    if (!line) return '4000';
    const raw = line.slice(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
    return /^\d+$/.test(raw) ? raw : '4000';
  } catch {
    return '4000';
  }
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      /* 127.0.0.1 rather than localhost: it hits the IPv4 loopback directly
         and matches the backend's ALLOWED_CIDRS (127.0.0.1/32). */
      '/api': `http://127.0.0.1:${backendPort()}`,
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});

// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://sukarnoputrotrans.my.id',
  output: 'server',
  trailingSlash: 'ignore',
  // SPT_DATA: folder data lain, dipakai saat menguji supaya data asli tidak tersentuh
  adapter: cloudflare({ imageService: 'passthrough', persistState: process.env.SPT_DATA ? { path: process.env.SPT_DATA } : true }),
  integrations: [react()],
  session: false,
  // Pemeriksaan asal permintaan dilakukan di src/middleware.ts, yang juga mencakup permintaan JSON
  security: { checkOrigin: false },
  // Penanda build: halaman jadi yang tersimpan dibuat ulang setelah kode baru ditayangkan
  vite: { define: { __BUILD__: JSON.stringify(Date.now().toString(36)) } },
  devToolbar: { enabled: false },
});

// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import react from '@astrojs/react';

const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');
const projectId = env.PUBLIC_SANITY_PROJECT_ID;

// Studio (/admin) hanya dipasang bila project Sanity sudah dibuat dan ID-nya ada di .env.
// Tanpa ID, situs tetap dibangun dengan konten bawaan di src/content/default.ts.
const cms = projectId
  ? [
      sanity({
        projectId,
        dataset: env.PUBLIC_SANITY_DATASET || 'production',
        apiVersion: '2024-01-01',
        useCdn: false,
        studioBasePath: '/admin',
      }),
      react(),
    ]
  : [];

export default defineConfig({
  site: env.SITE_URL || 'https://sukarno-putro-trans.vercel.app',
  output: 'static',
  integrations: [...cms, sitemap({ filter: (page) => !page.includes('/admin') })],
});

// Worker, database D1 (DB), dan penyimpanan foto KV (FOTO). Semuanya muat di paket gratis Cloudflare.
import { bindings, defineConfig } from 'cf/config';

// Database di komputer sendiri (`npm run dev`) terpisah dari yang di internet
const LOKAL = '00000000-0000-4000-8000-000000000001';

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'spt-website',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-01',
    workersDev: true,
    domains: ['sukarnoputrotrans.my.id', 'www.sukarnoputrotrans.my.id'],
    // Catatan kunjungan dan waktu kerja server, gratis sampai 200.000 per hari
    observability: { enabled: true },
    env: {
      DB: bindings.d1({ name: 'spt-cms', id: mode === 'development' ? LOKAL : 'c30f2044-883d-42c0-bc9b-e546964dc79a' }),
      FOTO: bindings.kv({ id: '8c031e8e5ef549c1a91a270526dcca06' }),
      // Diminta saat membuat akun pemilik pertama di internet, supaya tidak didahului orang lain
      CMS_KODE_AKTIVASI: bindings.secret(),
    },
  },
}));

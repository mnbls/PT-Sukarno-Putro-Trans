# Website PT. Sukarno Putro Trans

Company profile jasa sewa truk charter (truk + sopir + BBM) untuk pabrik di Jawa dan Bali. Dibangun dengan Astro (statis), vanilla CSS, dan Sanity CMS, lalu di-deploy ke Vercel (utama: https://sukarno-putro-trans.vercel.app). Cloudflare Workers tetap bisa dipakai, tapi alamat `*.workers.dev` diblokir sebagian provider di Indonesia.

## Perintah

| Perintah | Fungsi |
| :--- | :--- |
| `npm install` | Pasang dependensi |
| `npm run dev` | Server lokal di `localhost:4321` |
| `npm run build` | Build statis ke `dist/` |
| `npm run check` | Tes unit + build (jalankan sebelum push) |
| `npx vercel deploy --prod` | Deploy ke Vercel (utama). Header keamanan di `vercel.json` |
| `npx wrangler deploy` | Deploy `dist/` ke Cloudflare (cadangan, setelah `npm run build`). Header di `public/_headers` |

## Struktur

```text
src/
├── components/   # Navbar, Footer, HeroHalaman, ArmadaGrid, AlurKerja, FormPenawaran, KantorPeta, CtaAkhir, ...
├── content/      # Konten bawaan (kontak, armada) dari wawancara dan Google Maps; foto.ts = foto sementara
├── layouts/      # BaseLayout: SEO, schema.org, navbar, footer, tombol WA
├── lib/          # cms.ts (ambil data Sanity), whatsapp.ts (semua tautan WA)
├── pages/        # /, /armada, /layanan, /profil, /kontak, 404
├── sanity/       # Skema Studio: siteSettings (kontak), truk (armada)
└── styles/       # global.css: token warna merah-putih, Plus Jakarta Sans, tombol pill (lihat DESIGN.md)
```

## Sanity CMS

Situs tetap bisa dibangun tanpa Sanity karena memakai konten bawaan di `src/content/default.ts`. Untuk mengaktifkan Studio di `/admin`:

1. Buat project di https://www.sanity.io/manage, lalu tambahkan `http://localhost:4321` dan domain produksi ke CORS origins.
2. Salin `.env.example` menjadi `.env`, lalu isi `PUBLIC_SANITY_PROJECT_ID`.
3. `npm run dev`, buka `/admin`, lalu isi **Kontak & Alamat** dan **Armada**.

Isian Studio menimpa konten bawaan. Field yang dikosongkan tetap memakai nilai bawaan. Karena situsnya statis, perubahan di Studio baru tampil setelah build ulang (misalnya lewat Deploy Hook Cloudflare yang dipicu webhook Sanity).

## Yang masih perlu dari perusahaan

- Foto armada SPT sendiri (sekarang foto contoh), tanpa orang dan tanpa nopol terbaca.
- Jam kantor lengkap dan jumlah unit per jenis truk.
- Kapasitas ton untuk CDD Long dan Fuso Standar (sekarang tampil "tanya").
- Domain sendiri (mis. sukarnoputrotrans.com atau .co.id). Sekarang situs memakai `sukarno-putro-trans.vercel.app`; setelah domain dibeli, ganti di `astro.config.mjs` dan `public/robots.txt`.

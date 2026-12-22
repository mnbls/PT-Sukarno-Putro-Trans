# Website PT. Sukarno Putro Trans

Company profile jasa sewa truk charter (truk + sopir + BBM) untuk pabrik di Jawa dan Bali. Dibangun dengan Astro (statis), vanilla CSS, dan Sanity CMS, lalu di-deploy ke Vercel (utama: https://sukarnoputrotrans.my.id). Cloudflare Workers tetap bisa dipakai, tapi alamat `*.workers.dev` diblokir sebagian provider di Indonesia.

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
├── components/   # Navbar, Footer, HeroHalaman, ArmadaKatalog, AlurKerja, FormPenawaran, KantorPeta, CtaAkhir, ...
├── content/artikel/  # Satu berkas Markdown = satu artikel; fotonya di gambar/
├── content/      # Konten bawaan (kontak, armada) dari wawancara dan Google Maps; foto.ts = foto sementara
├── layouts/      # BaseLayout: SEO, schema.org, navbar, footer, tombol WA
├── lib/          # cms.ts (ambil data Sanity), whatsapp.ts (semua tautan WA), artikel.ts (satu pintu data artikel)
├── pages/        # /, /armada, /layanan, /profil, /artikel, /kontak, 404
├── sanity/       # Skema Studio: siteSettings (kontak), truk (armada)
└── styles/       # global.css: token warna, huruf Archivo, tombol (lihat DESIGN.md)
```

## Artikel

Tiap artikel adalah satu berkas di `src/content/artikel/`. Isian di bagian atas berkas diperiksa saat build (`src/content.config.ts`), jadi isian yang kosong atau salah langsung ketahuan.

| Ingin | Caranya |
| :--- | :--- |
| Meninjau draf | `npm run dev`, lalu buka `/artikel/`. Draf diberi tanda dan catatan yang perlu dikonfirmasi |
| Menerbitkan | Ubah `status: draf` menjadi `status: terbit`, sesuaikan `tanggal`, lalu deploy |
| Memilih artikel unggulan | `unggulan: true` di satu artikel. Kalau tidak ada, yang terbaru dipakai |
| Menambah kategori | `src/content/kategori.ts`. Kategori tanpa artikel terbit tidak ditampilkan |
| Menaruh gambar di isi | Isi `gambarPendukung`, lalu tulis `<!-- gambar 1 -->` di tempatnya |

Draf tidak pernah ikut di build biasa. Untuk membangun versi peninjauan: `TAMPILKAN_DRAF=1 npm run build` (jangan di-deploy ke produksi).

**Menyambungkan ke CMS nanti.** Halaman hanya mengenal bentuk `Artikel` di `src/lib/artikel.ts`. Buat skema CMS dengan nama isian yang sama seperti di `src/content.config.ts`, lalu ganti isi fungsi `muat()` supaya mengambil dari CMS dan mengembalikan bentuk yang sama. Halaman, pencarian, SEO, dan artikel terkait tidak perlu diubah.

Foto artikel masih foto stok: rak-gudang (CHUTTERSNAP), forklift-muat (metin erkut bayrak), palet-plastik (Sean Thoman), truk-tol-senja (Abhishek Mamidipally), papan-catatan (Vladislav Igumnov), navigasi-ponsel (William Hadley), semuanya Unsplash; sisanya sama dengan foto di `src/content/foto.ts`.

## Sanity CMS

Situs tetap bisa dibangun tanpa Sanity karena memakai konten bawaan di `src/content/default.ts`. Untuk mengaktifkan Studio di `/admin`:

1. Buat project di https://www.sanity.io/manage, lalu tambahkan `http://localhost:4321` dan domain produksi ke CORS origins.
2. Salin `.env.example` menjadi `.env`, lalu isi `PUBLIC_SANITY_PROJECT_ID`.
3. `npm run dev`, buka `/admin`, lalu isi **Kontak & Alamat** dan **Armada**.

Isian Studio menimpa konten bawaan. Field yang dikosongkan tetap memakai nilai bawaan. Karena situsnya statis, perubahan di Studio baru tampil setelah build ulang (misalnya lewat Deploy Hook Cloudflare yang dipicu webhook Sanity).

## Yang masih perlu dari perusahaan

- Foto armada SPT sendiri. **Semua foto di situs masih foto stok** (daftar dan ukurannya di `src/content/foto.ts`), jadi semuanya perlu diganti:
  - prioritas 1: enam foto jenis truk (1200×675, tampak samping depan) dan foto hero. Hero memakai dua berkas: foto utuh dan `hero-truk-depan` (badan truk tanpa latar) yang harus sama ukuran dan posisinya;
  - prioritas 2: foto muat, bongkar, kantor, dan truk di jalan;
  - tanpa wajah orang dan tanpa nopol terbaca.
- Jam kantor lengkap dan jumlah unit per jenis truk.
- Kapasitas ton untuk CDD Long dan Fuso Standar (sekarang tampil "tanya").
- Domain `sukarnoputrotrans.my.id` (IDwebhost, nameserver Vercel) jatuh tempo 16 Desember 2027; perpanjang Rp22.000 per tahun.

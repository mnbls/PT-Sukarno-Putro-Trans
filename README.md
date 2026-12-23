# Website PT. Sukarno Putro Trans

Company profile jasa sewa truk charter (truk + sopir + BBM) untuk pabrik di Jawa dan Bali, dengan halaman pengelola sendiri di `/admin`. Dibangun dengan Astro, vanilla CSS, React (hanya di `/admin`), dan berjalan di Cloudflare Workers paket gratis (database D1, foto di KV). Alamat: https://sukarnoputrotrans.my.id.

Cara memakai halaman pengelola untuk staf ada di [PANDUAN-CMS.md](PANDUAN-CMS.md). Panduan yang sama tampil di menu Panduan.

## Perintah

| Perintah | Fungsi |
| :--- | :--- |
| `npm install` | Pasang dependensi |
| `npm run data:lokal` | Buat tabel dan isi awal di komputer ini (sekali saja, sebelum `dev`) |
| `npm run dev` | Server lokal di `localhost:4321`, halaman pengelola di `/admin/` |
| `npm run build` | Build ke `.cloudflare/output/` |
| `npm run preview` | Menjalankan hasil build di mesin Cloudflare lokal |
| `npm run check` | Tes unit + build (jalankan sebelum tayang) |
| `npm run tayang` | Build, lalu tayangkan ke Cloudflare |

## Struktur

```text
src/
├── cms/
│   ├── skema.ts      # Semua menu, bagian, dan isian: label, bantuan, aturan. Tambah isian baru di sini
│   ├── periksa.ts    # Pemeriksaan isian, dipakai dashboard dan server
│   ├── sandi.ts      # Hitungan kata sandi, berjalan di browser
│   ├── bawaan/       # Isi bagian halaman sebelum pernah diubah
│   └── server/       # Database, akun, foto, artikel, halaman jadi
├── admin/            # Tampilan dashboard (React)
├── worker.ts         # Pintu masuk: mengirim halaman jadi, header keamanan, alihan www
├── middleware.ts     # Memuat isi website, menjaga /admin dan /api/cms, pratinjau
├── components/, layouts/, pages/  # Website; semua isinya dari Astro.locals.situs
├── lib/              # whatsapp.ts (semua tautan WA), artikel-util.ts
└── styles/           # global.css: token warna, huruf Archivo, tombol (lihat DESIGN.md)
migrations/           # Tabel database dan isi awal (truk, foto, artikel)
cloudflare.config.ts  # Nama server, database, penyimpanan foto
```

## Database

| Tabel | Isi |
| :--- | :--- |
| `isi` | Satu baris per bagian halaman (misalnya `beranda.hero`), isinya JSON |
| `armada` | Truk, urutan, dan status tampil |
| `artikel` | Artikel, status draf/terbit, slug |
| `foto` | Data foto. Berkasnya (640, 1200, 2000 piksel) ada di KV `FOTO` |
| `pengguna`, `sesi`, `percobaan` | Akun, sesi masuk, pembatas tebak sandi |
| `riwayat` | Isi sebelum tiap perubahan, untuk "Kembalikan versi sebelumnya" |
| `halaman` | Halaman jadi yang dikirim ke pengunjung, dibuat ulang setelah ada yang disimpan |
| `meta` | Nomor versi isi website |

Di komputer sendiri datanya ada di `.cloudflare/state`.

## Supaya tetap di paket gratis

Paket gratis memberi server 10 milidetik kerja per kunjungan dan 100.000 kunjungan per hari. Karena itu:

- Pengunjung menerima halaman jadi dari tabel `halaman`, tanpa menjalankan Astro (`src/worker.ts`).
- Foto dikecilkan di browser staf, bukan di server (`siapkanFoto` di `src/admin/alat.ts`).
- Hitungan kata sandi yang berat berjalan di browser (`src/cms/sandi.ts`). Server hanya menyimpan sidiknya.
- Halaman pengelola digambar di browser (`client:only`).

Jangan memakai layanan yang meminta kartu (R2, Images, Workers Paid). Paket gratis tidak menagih: kalau jatah habis, layanan berhenti sampai jatah berikutnya.

## Menayangkan di Cloudflare

1. Buat akun gratis di https://dash.cloudflare.com, lalu masuk dari komputer ini: `npx cf auth login`.
2. Buat database: `npx cf d1 create --name spt-cms`. Salin nomornya ke `cloudflare.config.ts` dan perintah `data` di `package.json`. (Langkah 2 sampai 5 sudah dikerjakan.)
3. Buat penyimpanan foto: `npx cf kv namespaces create --title spt-foto`. Tulis nomornya di `cloudflare.config.ts`: `FOTO: bindings.kv({ id: '…' })`.
4. Isi database: `npm run data`.
5. Tulis `CMS_KODE_AKTIVASI=…` (kode acak buatan sendiri) di berkas `.dev.vars.tayang`. Berkas ini tidak masuk GitHub.
6. Tayangkan: `npm run tayang -- --secrets-file .dev.vars.tayang`. Coba dulu di alamat `workers.dev` yang muncul, dan periksa waktu CPU di dashboard Cloudflare.
7. Buka `/admin/`, isi kode aktivasi, lalu buat akun pemilik.
8. Pindahkan domain: tambahkan `sukarnoputrotrans.my.id` di Cloudflare (paket Free), salin catatan DNS yang ada, termasuk `weblama` (CNAME ke `cname.vercel-dns.com`, tanpa proxy), baru ganti nameserver di IDwebhost.
9. Setelah domain aktif, tambahkan `domains: ['sukarnoputrotrans.my.id', 'www.sukarnoputrotrans.my.id']` di `cloudflare.config.ts`, lalu tayangkan lagi.

Sebelum cabang `cms` digabung ke `main`, putuskan dulu sambungan GitHub di project Vercel. Kalau tidak, Vercel mencoba membangun kode yang bukan untuknya.

## Yang masih perlu dari perusahaan

- Foto armada SPT sendiri. **Semua foto di situs masih foto stok** (daftar dan ukurannya di `migrations/0002_isi_awal.sql`), jadi semuanya perlu diganti:
  - prioritas 1: enam foto jenis truk (1200×675, tampak samping depan) dan foto hero. Hero memakai dua berkas: foto utuh dan `hero-truk-depan` (badan truk tanpa latar) yang harus sama ukuran dan posisinya;
  - prioritas 2: foto muat, bongkar, kantor, dan truk di jalan;
  - tanpa wajah orang dan tanpa nopol terbaca.
- Jam kantor lengkap dan jumlah unit per jenis truk.
- Kapasitas ton untuk CDD Long dan Fuso Standar (sekarang tampil "tanya").
- Domain `sukarnoputrotrans.my.id` (IDwebhost, sekarang nameserver Vercel) jatuh tempo 16 Desember 2027; perpanjang Rp22.000 per tahun.

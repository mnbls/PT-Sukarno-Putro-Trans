# DESIGN.md: PT Sukarno Putro Trans

Sistem desain website company profile SPT. Gaya mengikuti situs referensi Suka Cita Berwisata (permintaan pemilik, 14 Des 2026), dengan basis warna merah-putih. Semua token ada di `src/styles/global.css`.

## Arah

Company profile yang bersih dan bisa dipercaya untuk staf logistik/purchasing pabrik. Polanya:
- hero berfoto penuh dengan overlay gelap;
- section terang yang bergantian dengan section merah gelap;
- kartu membulat dan tombol pill;
- ajakan WhatsApp di setiap titik keputusan.

Pesan utamanya **kepastian dan transparansi**: setiap janji disertai mekanismenya (data sopir, foto muat, link GPS, berita acara).

## Warna

| Token | Nilai | Peran |
| --- | --- | --- |
| `--color-primary` | `#c4161c` | Tombol utama, eyebrow, ikon, tautan |
| `--color-primary-hover` / `-active` | `#a51217` / `#8a0f13` | Hover, teks galat |
| `--color-primary-light` | `#fdecec` | Latar ikon, fokus input |
| `--color-accent` | `#ffb8b2` | Sorotan di atas foto/permukaan gelap (baris terakhir judul hero, spesifikasi kartu armada) |
| `--color-whatsapp` | `#3b7257` | Semua tombol WhatsApp: hijau sage yang kalem (permintaan pemilik), teks putih tetap lolos AA |
| `--color-surface-dark` | `#2a0d0f` | Section armada/jaminan, footer, bagian bawah CTA akhir |
| `--color-bg-subtle` | `#faf7f7` | Section selang-seling, isian form |
| `--color-text-primary` / `-secondary` / `-muted` | `#231415` / `#5a4546` / `#77605f` | Judul, isi, keterangan |

Aturan: merah dipakai untuk aksi dan aksen, tidak untuk latar luas. Latar gelap memakai merah tua `#2a0d0f`, bukan hitam.

## Tipografi

- Satu keluarga huruf: **Plus Jakarta Sans** (variabel, self-host lewat `@fontsource-variable`).
- Judul 700, hero 800 kapital. Isi 400 dengan line-height 1.65.
- Skala fluid:
  - `--text-hero` 38–68 px
  - `--text-h1` 34–52 px
  - `--text-h2` 28–40 px
  - `--text-h3` 19–22 px
  - `--text-lead` 17–19 px
- Eyebrow (`.eyebrow`): 13 px, 700, kapital, tracking 0.14em, merah (di section gelap memakai `--color-accent`).

## Ruang, bentuk, bayangan

- Kontainer 1240 px, gutter 16–40 px, jarak section 72–112 px (`--space-section`).
- Radius: 8 untuk badge, 12 untuk input dan ikon, 20 untuk kartu dan foto, pill untuk tombol.
- Bayangan bernada merah tua (`--shadow-sm` sampai `--shadow-xl`), dipakai tipis. Kartu di section gelap memakai garis `rgb(255 255 255 / .14)` tanpa bayangan.

## Komponen

| Komponen | Isi |
| --- | --- |
| `Navbar` | Transparan di atas hero, putih saat di-scroll >24 px. Menu tengah, tombol "Minta Penawaran" kanan. Di ≤900 px menjadi menu layar penuh (Esc menutup). |
| `HeroHalaman` | Hero foto untuk halaman dalam: eyebrow, h1, pengantar, slot untuk tombol. |
| `ArmadaGrid` | Kartu armada di section gelap. Tiap jenis memakai foto contoh 16:9 dari `fotoUnit` (`content/foto.ts`) dengan label "Contoh unit" dan kredit bila lisensi memintanya; jenis tanpa foto jatuh ke siluet `TrukSiluet`. Tautan mengisi jenis truk di form (`data-truk` atau `?truk=id`). Di ≤600 px menjadi baris geser dengan scroll-snap. |
| `BuktiPengiriman` | Empat poin transparansi dengan ikon dalam kotak merah muda. |
| `AlurKerja` | Garis waktu enam tahap dengan ikon di titik bulat dan garis putus-putus merah. Mendatar 6 kolom di atas 1000 px, menurun di sisi kiri di bawahnya. Titik pertama dan terakhir terisi merah. |
| `PetaJangkauan` | Peta Jawa–Bali (Natural Earth, domain publik) di section gelap: daratan merah bergradasi, busur putus-putus dari kantor SPT ke kota besar, label kantor putih berdenyut. Di ≤600 px nama kota disembunyikan, tinggal titik. |
| `Faq` | Dua kolom: kepala lengket di kiri dengan tombol WhatsApp, akordeon `<details>` di kanan; ikon plus berputar jadi silang. Ikut menulis JSON-LD FAQPage. Jawaban hanya dari data wawancara. |
| `FormPenawaran` | Kartu putih; field wajib "dari" dan "tujuan" dengan galat inline. Submit membuka wa.me dengan pesan tersusun. Prop `judul` = `h2`/`h3` mengikuti struktur halaman. |
| `KantorPeta` | Alamat, telepon, jam, tombol Google Maps, dan iframe peta. |
| `CtaAkhir` | Kartu foto + teks yang menjembatani section terang dan footer gelap. |
| `Footer` | Merah tua: identitas, navigasi, kontak. |
| `WaMengambang` | Tombol WhatsApp bulat di kanan bawah; label muncul saat hover. |

Tombol: `.btn-primary` (merah), `.btn-wa` (hijau), `.btn-outline` (garis merah), `.btn-ghost-light` (kaca di atas foto/gelap).

## Gerak

Hanya muncul halus (`[data-reveal]`: opacity + 20 px, 0.7 s, ease-out) dan hover ringan pada kartu dan tombol. Semua mati di `prefers-reduced-motion`. Tanpa JS, konten tetap tampil.

## Foto

`src/content/foto.ts` berisi foto Pexels (truk Indonesia, disimpan di `public/foto/`) sebagai **pengganti sementara**. Ganti dengan foto armada SPT asli (tanpa orang, tanpa nopol yang terbaca) begitu tersedia. Jangan pakai foto papan jadwal atau foto berisi wajah mahasiswa dari laporan wawancara.

## Yang tidak boleh

- Testimoni, logo klien, harga, atau angka yang tidak berasal dari perusahaan.
- Warna merah untuk latar luas, atau hitam murni untuk permukaan gelap.
- Font kedua.

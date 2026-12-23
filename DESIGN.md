# DESIGN.md: PT Sukarno Putro Trans

Sistem desain website company profile SPT, versi 2 (22 Des 2026). Menggantikan gaya kartu membulat yang mengikuti situs Suka Cita. Semua token ada di `src/styles/global.css`.

## Arah

Industrial, kokoh, dan mapan. Pembacanya staf logistik/purchasing pabrik. Pesan utamanya **kepastian dan transparansi**: setiap janji disertai mekanismenya (data sopir, foto muat, link GPS, berita acara).

Gagasan visualnya satu: **garis mendatar yang menebal dan menipis pada bola dunia logo SPT**. Garis itu dipakai untuk pergantian section (`Garis`, tepi atas `CtaAkhir`), sapuan tombol, garis bawah menu, bukaan foto dalam bilah, dan penanda poin aktif.

## Warna

| Token | Nilai | Peran |
| --- | --- | --- |
| `--color-primary` | `#c4161c` | Aksi utama, aksen, dan satu bidang luas: alur kerja |
| `--color-surface-dark` | `#16181b` | Aspal: hero halaman dalam, jangkauan + bukti, footer |
| `--color-bg-subtle` | `#eceef0` | Beton: armada, penawaran |
| `--color-langit` | `#c6ccd2` | Langit mendung hero beranda |
| `--color-whatsapp` | `#3b7257` | Semua tombol WhatsApp dan pratinjau pesan: hijau kalem (permintaan pemilik) |

Merah sebagai latar luas hanya untuk alur kerja. Jangan ditambah di section lain.

## Tipografi

Satu keluarga huruf: **Archivo** variabel (self-host, sumbu lebar dan tebal). Judul memakai `font-stretch: var(--lebar)` dan bobot 750–800; isi memakai lebar normal. Huruf kapital hanya di judul hero beranda. Tidak ada label kecil di atas judul: nama bagian pindah ke rel kiri (`RelRute`, dari atribut `data-rel`) dan remah roti.

## Bentuk

Sudut 3–6 px. Foto tanpa sudut membulat, sering menembus tepi layar atau menumpang ke section berikutnya. Bayangan hanya untuk benda yang memang mengambang (form, lembar berkas, kartu kantor).

## Komponen

| Komponen | Isi |
| --- | --- |
| Hero beranda | Lapisan: langit → foto → judul → badan truk (`hero-truk-depan`) → angka. Baris judul memendek ke bawah mengikuti atap truk; saat digulir judul lewat di belakang truk. Ponsel dan tablet tegak: teks → truk → tombol → angka. |
| `Garis` | Peralihan antar-section, prop `dari` dan `ke`. |
| `ArmadaKatalog` | Foto besar + enam baris `<details name>` dengan batang volume berskala sama. Unit berganti mengikuti guliran: di layar lebar katalog tertahan dan tiap langkah memilih jenis berikutnya, di HP foto menempel dan mengikuti baris yang lewat. Klik baris melompat ke jenis itu. Label "Contoh unit" dan kredit wajib tetap ada. Jenis tanpa foto jatuh ke `TrukSiluet`. |
| `BuktiPengiriman` | Empat poin memilih lembar contoh berkas. Data disamarkan dan diberi keterangan "bukan pelacakan langsung"; jangan dibuat seperti dashboard sungguhan. |
| `AlurKerja` | ≥901 px: layar menempel, jalan bergeser mendatar mengikuti gulir. Selain itu garis menurun. |
| `Kendala` | Tiga langkah tersambung satu garis. |
| `FormPenawaran` | Pratinjau di samping memakai `pesanPenawaran()` yang sama dengan pesan yang dikirim. |
| `KantorPeta` | Peta lebar dengan kartu alamat menumpang. |
| `CtaAkhir` | Foto selebar layar; prop `dari` = warna section di atasnya. |
| `/artikel/` | Kepala aspal dengan satu artikel unggulan (foto menembus tepi kanan), lalu saringan bergaya garis menu dan daftar berirama 7–5 / 5–7 tanpa kotak kartu. Kategori dan tanggal di bawah judul, bukan di atasnya. |
| `/artikel/[slug]/` | Kepala beton terang, foto utama di perbatasan beton dan putih, daftar isi menempel di kiri (≥1080 px), kolom baca maks. 43rem. Kutipan dibuka tiga garis logo. Ajakan penutup sengaja kecil, bukan `CtaAkhir`. |
| `WaMengambang` | Minggir selama tombol WhatsApp lain terlihat. |

## Halaman pengelola (/admin)

Gaya sendiri di `src/admin/gaya.css`, satu keluarga dengan website: menu samping aspal, latar beton, huruf Archivo lebar normal, sudut 6 px. Tombol utama hitam aspal. Merah hanya untuk menu aktif (tiga garis logo), menghapus, dan kesalahan. Hijau untuk "terbit", kuning untuk "draf" dan "belum disimpan". Setiap isian: label tebal, bantuan, contoh, baru kotaknya; placeholder tidak pernah menggantikan label. Istilah teknis (slug, metadata, alt) tidak tampil. Tombol simpan selalu menempel di bawah layar.

## Gerak

CSS scroll-driven animation (`animation-timeline`) selalu di dalam `@supports` dan `prefers-reduced-motion: no-preference`; tanpa itu isi tetap lengkap dan diam. Tulis sebagai longhand (`animation-name`, `-timing-function`, `-fill-mode`, `-timeline`), bukan shorthand `animation`: pengemas CSS merusaknya. `scripts/cek-css.mjs` menggagalkan build kalau terjadi lagi. JS hanya untuk memilih armada/berkas, hitung angka, dan rel. Tanpa JS semua isi tetap terbaca.

## Foto

Semua foto di `migrations/0002_isi_awal.sql` adalah foto stok **sementara**. Ganti dengan foto SPT asli. Jangan pakai foto papan jadwal atau foto berisi wajah mahasiswa dari laporan wawancara.

## Yang tidak boleh

- Testimoni, logo klien, harga, atau angka yang tidak berasal dari perusahaan.
- Siluet atau ilustrasi truk sebagai pengganti foto armada (permintaan pemilik).
- Kartu ikon seragam, label kapital kecil di atas judul, font kedua.

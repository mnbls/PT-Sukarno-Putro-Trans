// Peta isi website → menu CMS. Satu sumber untuk formulir di dashboard, pemeriksaan isian,
// pratinjau, dan keterangan "digunakan pada". Menambah isian baru cukup di sini dan di bawaan.ts.
// Label dan petunjuk dibaca staf yang tidak paham teknis: pakai bahasa sehari-hari.

export type JenisBidang = 'teks' | 'paragraf' | 'foto' | 'daftar' | 'pilihan' | 'centang' | 'tautan' | 'telepon' | 'surel' | 'tanggal';

export interface Bidang {
  nama: string;
  label: string;
  jenis: JenisBidang;
  bantuan?: string;
  contoh?: string;
  wajib?: boolean;
  /** jumlah huruf (teks) atau jumlah baris daftar */
  maks?: number;
  min?: number;
  /** tinggi kotak tulis */
  baris?: number;
  pilihan?: { nilai: string; label: string }[];
  /** isi tiap baris daftar */
  isi?: Bidang[];
  /** sebutan satu baris daftar, mis. "pertanyaan" */
  sebutan?: string;
  /** jumlah dan urutan daftar terikat pada gambar di website */
  tetap?: boolean;
  /** pola isian beserta pesan kalau salah */
  pola?: { uji: RegExp; pesan: string };
}

export interface Bagian {
  kunci: string;
  judul: string;
  keterangan: string;
  /** halaman tempat bagian ini tampil, untuk pratinjau */
  halaman: string;
  /** elemen yang disorot di pratinjau */
  sorot?: string;
  /** peringatan bila bagian ini dipakai di beberapa tempat */
  jugaDi?: string;
  bidang: Bidang[];
}

export interface Menu {
  id: string;
  nama: string;
  keterangan: string;
  halaman: string;
  bagian: Bagian[];
}

const judul = (maks = 90, bantuan?: string): Bidang => ({ nama: 'judul', label: 'Judul', jenis: 'teks', wajib: true, maks, bantuan });
const deskripsi = (label = 'Deskripsi', maks = 320, wajib = true): Bidang => ({ nama: 'deskripsi', label, jenis: 'paragraf', wajib, maks, baris: 3 });
const foto = (label = 'Foto', bantuan?: string, nama = 'foto'): Bidang => ({ nama, label, jenis: 'foto', wajib: true, bantuan });

const google = (menu: string, namaHalaman: string, halaman: string): Bagian => ({
  kunci: `${menu}.google`,
  judul: 'Tampilan di hasil pencarian Google',
  keterangan: `Judul dan penjelasan halaman ${namaHalaman} saat muncul di Google. Tidak perlu diubah kalau Anda ragu.`,
  halaman,
  bidang: [
    { nama: 'judul', label: 'Judul di Google', jenis: 'teks', wajib: true, maks: 70, bantuan: 'Sebutkan isi halaman dan nama kota atau layanan. Paling pas 60 huruf atau kurang.' },
    { nama: 'deskripsi', label: 'Penjelasan di Google', jenis: 'paragraf', wajib: true, maks: 170, baris: 3, bantuan: 'Satu atau dua kalimat yang membuat orang ingin membuka halaman ini.' },
  ],
});

const kepala = (menu: string, namaHalaman: string, halaman: string): Bagian => ({
  kunci: `${menu}.hero`,
  judul: 'Bagian paling atas',
  keterangan: `Judul besar, kalimat pembuka, dan foto utama di bagian atas halaman ${namaHalaman}.`,
  halaman,
  sorot: '.hero-halaman',
  bidang: [judul(70), deskripsi('Kalimat pembuka', 260), foto('Foto utama', 'Foto mendatar yang cukup lebar. Sisi kirinya akan menggelap supaya tulisan tetap terbaca.')],
});

const angka = (sebutan = 'angka'): Bidang[] => [
  { nama: 'angka', label: 'Angka', jenis: 'teks', wajib: true, maks: 12, contoh: '±40' },
  { nama: 'label', label: `Keterangan ${sebutan}`, jenis: 'teks', wajib: true, maks: 40, contoh: 'Truk siap jalan' },
];

export const menuKonten: Menu[] = [
  {
    id: 'beranda',
    nama: 'Beranda',
    keterangan: 'Kelola tulisan dan foto di halaman depan website. Urutannya sama seperti yang dilihat pengunjung, dari atas ke bawah.',
    halaman: '/',
    bagian: [
      {
        kunci: 'beranda.hero',
        judul: 'Foto dan judul utama',
        keterangan: 'Hal pertama yang dilihat pengunjung: foto besar, judul, dan kalimat pembuka di bagian paling atas halaman Beranda.',
        halaman: '/',
        sorot: '.hero',
        bidang: [
          { nama: 'judul', label: 'Judul besar', jenis: 'paragraf', wajib: true, maks: 90, baris: 4, bantuan: 'Tekan Enter untuk pindah baris, paling banyak 4 baris. Baris yang pendek tampil lebih rapi.' },
          deskripsi('Kalimat pembuka', 220),
          foto('Foto utama', 'Tulisan di atas foto berwarna gelap, jadi pilih foto yang bagian atasnya terang, misalnya langit. Ukuran yang pas: lebar 2000 piksel atau lebih.'),
          { nama: 'catatan', label: 'Tulisan kecil di bawah foto', jenis: 'teks', maks: 60, contoh: 'PT. Sukarno Putro Trans · Sukoharjo' },
        ],
      },
      {
        kunci: 'beranda.angka',
        judul: 'Angka perusahaan',
        keterangan: 'Deretan angka tepat di bawah foto utama, misalnya jumlah truk dan sopir.',
        halaman: '/',
        sorot: '.hero__bawah',
        bidang: [{ nama: 'daftar', label: 'Daftar angka', jenis: 'daftar', sebutan: 'angka', min: 2, maks: 4, isi: angka() }],
      },
      {
        kunci: 'beranda.tentang',
        judul: 'Tentang perusahaan',
        keterangan: 'Perkenalan singkat perusahaan, dengan foto dan tiga angka pendukung. Cerita lengkapnya ada di menu Profil Perusahaan.',
        halaman: '/',
        sorot: '#tentang',
        bidang: [
          judul(),
          { nama: 'isi', label: 'Isi tulisan', jenis: 'paragraf', wajib: true, maks: 900, baris: 9, bantuan: 'Beri satu baris kosong untuk memulai paragraf baru.' },
          foto('Foto pendukung'),
          { nama: 'angka', label: 'Angka pendukung', jenis: 'daftar', sebutan: 'angka', min: 1, maks: 3, isi: angka() },
        ],
      },
      {
        kunci: 'beranda.jangkauan',
        judul: 'Peta wilayah layanan',
        keterangan: 'Tulisan di atas peta Jawa dan Bali. Gambar petanya tidak bisa diubah dari sini.',
        halaman: '/',
        sorot: '#jangkauan',
        bidang: [judul(), deskripsi()],
      },
      {
        kunci: 'beranda.bukti',
        judul: 'Judul “yang diterima klien”',
        keterangan: 'Judul di atas empat hal yang diterima klien. Keempat isinya diubah di menu Layanan.',
        halaman: '/',
        sorot: '#bukti',
        bidang: [judul()],
      },
      {
        kunci: 'beranda.armada',
        judul: 'Judul daftar armada',
        keterangan: 'Tulisan di atas daftar truk. Data truknya diambil otomatis dari menu Armada, jadi tidak perlu diisi dua kali.',
        halaman: '/',
        sorot: '#armada',
        bidang: [judul(), deskripsi()],
      },
      {
        kunci: 'beranda.alur',
        judul: 'Judul alur kerja',
        keterangan: 'Tulisan di samping enam tahap kerja berlatar merah. Isi tiap tahap diubah di menu Layanan.',
        halaman: '/',
        sorot: '#alur',
        bidang: [judul(60), deskripsi('Kalimat pengantar', 200)],
      },
      {
        kunci: 'beranda.kendala',
        judul: 'Judul penanganan kendala',
        keterangan: 'Judul dan foto di samping langkah saat ada kendala. Langkah-langkahnya diubah di menu Layanan.',
        halaman: '/',
        sorot: '#kendala',
        bidang: [judul(), foto('Foto pendukung')],
      },
      {
        kunci: 'beranda.faq',
        judul: 'Tanya jawab',
        keterangan: 'Pertanyaan yang sering ditanyakan calon klien, beserta jawabannya.',
        halaman: '/',
        sorot: '#tanya-jawab',
        bidang: [
          judul(),
          deskripsi('Kalimat di bawah judul', 220),
          {
            nama: 'daftar',
            label: 'Daftar pertanyaan',
            jenis: 'daftar',
            sebutan: 'pertanyaan',
            min: 1,
            maks: 15,
            isi: [
              { nama: 'tanya', label: 'Pertanyaan', jenis: 'teks', wajib: true, maks: 120 },
              { nama: 'jawab', label: 'Jawaban', jenis: 'paragraf', wajib: true, maks: 600, baris: 4, bantuan: 'Tulisan {alamat} dan {jam kantor} otomatis diganti dengan data dari menu Kontak.' },
            ],
          },
        ],
      },
      {
        kunci: 'beranda.penawaran',
        judul: 'Judul form minta penawaran',
        keterangan: 'Tulisan di atas form minta penawaran dan peta kantor.',
        halaman: '/',
        sorot: '#minta-penawaran',
        bidang: [judul(), deskripsi()],
      },
      {
        kunci: 'umum.ajakan',
        judul: 'Ajakan menghubungi perusahaan',
        keterangan: 'Ajakan berlatar foto di bagian akhir halaman, dengan tombol WhatsApp.',
        halaman: '/',
        sorot: '.cta',
        jugaDi: 'halaman Armada, Layanan, Profil, dan Artikel',
        bidang: [judul(), deskripsi('Kalimat ajakan', 200), foto('Foto latar', 'Foto akan digelapkan supaya tulisan putih tetap terbaca.')],
      },
      google('beranda', 'Beranda', '/'),
    ],
  },
  {
    id: 'armada',
    nama: 'Armada',
    keterangan: 'Kelola daftar truk. Data yang sama dipakai di halaman Armada, halaman Beranda, dan pilihan truk di form penawaran.',
    halaman: '/armada/',
    bagian: [
      kepala('armada', 'Armada', '/armada/'),
      {
        kunci: 'armada.katalog',
        judul: 'Judul daftar truk',
        keterangan: 'Tulisan di atas daftar truk pada halaman Armada.',
        halaman: '/armada/',
        sorot: '#jenis',
        bidang: [judul(), deskripsi()],
      },
      {
        kunci: 'armada.spesifikasi',
        judul: 'Tabel volume dan kapasitas',
        keterangan: 'Judul dan catatan pada tabel ringkasan. Angkanya diambil otomatis dari data tiap truk.',
        halaman: '/armada/',
        sorot: '#spesifikasi',
        bidang: [judul(), { nama: 'catatan', label: 'Catatan di bawah tabel', jenis: 'paragraf', maks: 260, baris: 3 }],
      },
      {
        kunci: 'armada.penawaran',
        judul: 'Judul form minta penawaran',
        keterangan: 'Judul di atas form minta penawaran pada halaman Armada.',
        halaman: '/armada/',
        sorot: '#minta-penawaran',
        bidang: [judul()],
      },
      google('armada', 'Armada', '/armada/'),
    ],
  },
  {
    id: 'layanan',
    nama: 'Layanan',
    keterangan: 'Kelola penjelasan layanan sewa truk: apa yang didapat klien, alur kerja, dan penanganan kendala.',
    halaman: '/layanan/',
    bagian: [
      kepala('layanan', 'Layanan', '/layanan/'),
      {
        kunci: 'layanan.charter',
        judul: 'Layanan sewa truk penuh',
        keterangan: 'Penjelasan layanan utama beserta daftar hal yang sudah termasuk dalam harga sewa.',
        halaman: '/layanan/',
        sorot: '#charter',
        bidang: [
          judul(),
          deskripsi('Penjelasan layanan', 420),
          {
            nama: 'termasuk',
            label: 'Yang sudah termasuk',
            jenis: 'daftar',
            sebutan: 'keunggulan',
            min: 1,
            maks: 6,
            isi: [{ nama: 'teks', label: 'Tulisan', jenis: 'teks', wajib: true, maks: 70, contoh: 'BBM sudah termasuk' }],
          },
          foto('Foto pendukung'),
        ],
      },
      {
        kunci: 'layanan.terima',
        judul: 'Yang diterima klien',
        keterangan: 'Empat hal yang diterima klien di setiap pengiriman, seperti data sopir dan link GPS.',
        halaman: '/layanan/',
        sorot: '#transparansi',
        jugaDi: 'halaman Beranda',
        bidang: [
          judul(),
          {
            nama: 'poin',
            label: 'Empat hal yang diterima',
            jenis: 'daftar',
            sebutan: 'poin',
            tetap: true,
            min: 4,
            maks: 4,
            isi: [
              { nama: 'judul', label: 'Judul', jenis: 'teks', wajib: true, maks: 40 },
              { nama: 'isi', label: 'Penjelasan', jenis: 'paragraf', wajib: true, maks: 160, baris: 2 },
            ],
          },
        ],
      },
      {
        kunci: 'layanan.kendala',
        judul: 'Penanganan kendala',
        keterangan: 'Langkah yang dilakukan perusahaan kalau ada masalah di jalan.',
        halaman: '/layanan/',
        sorot: '#kendala',
        jugaDi: 'halaman Beranda (langkah-langkahnya)',
        bidang: [
          judul(),
          deskripsi('Kalimat pengantar', 260),
          {
            nama: 'langkah',
            label: 'Langkah penanganan',
            jenis: 'daftar',
            sebutan: 'langkah',
            min: 1,
            maks: 5,
            isi: [
              { nama: 'judul', label: 'Judul langkah', jenis: 'teks', wajib: true, maks: 50 },
              { nama: 'isi', label: 'Penjelasan', jenis: 'paragraf', wajib: true, maks: 240, baris: 3 },
            ],
          },
        ],
      },
      {
        kunci: 'layanan.alur',
        judul: 'Alur kerja enam tahap',
        keterangan: 'Enam tahap kerja dari order sampai pembayaran, di bagian berlatar merah.',
        halaman: '/layanan/',
        sorot: '#alur',
        jugaDi: 'halaman Beranda (isi tahapnya)',
        bidang: [
          judul(60),
          {
            nama: 'tahap',
            label: 'Enam tahap',
            jenis: 'daftar',
            sebutan: 'tahap',
            tetap: true,
            min: 6,
            maks: 6,
            isi: [
              { nama: 'judul', label: 'Nama tahap', jenis: 'teks', wajib: true, maks: 24 },
              { nama: 'isi', label: 'Penjelasan', jenis: 'paragraf', wajib: true, maks: 220, baris: 3 },
            ],
          },
          foto('Foto tahap ke-2 (Muat)', undefined, 'fotoMuat'),
          foto('Foto tahap ke-3 (Perjalanan)', undefined, 'fotoJalan'),
          foto('Foto tahap ke-4 (Bongkar)', undefined, 'fotoBongkar'),
        ],
      },
      google('layanan', 'Layanan', '/layanan/'),
    ],
  },
  {
    id: 'profil',
    nama: 'Profil Perusahaan',
    keterangan: 'Kelola cerita, sejarah, dan identitas perusahaan di halaman Profil.',
    halaman: '/profil/',
    bagian: [
      kepala('profil', 'Profil', '/profil/'),
      {
        kunci: 'profil.cerita',
        judul: 'Cerita perusahaan',
        keterangan: 'Tulisan utama tentang perusahaan pada halaman Profil.',
        halaman: '/profil/',
        sorot: '#cerita',
        bidang: [judul(), { nama: 'isi', label: 'Isi cerita', jenis: 'paragraf', wajib: true, maks: 1600, baris: 11, bantuan: 'Beri satu baris kosong untuk memulai paragraf baru.' }],
      },
      {
        kunci: 'profil.sejarah',
        judul: 'Sejarah perusahaan',
        keterangan: 'Tahun-tahun penting yang tampil berurutan di bawah cerita perusahaan.',
        halaman: '/profil/',
        sorot: '.lini',
        bidang: [
          {
            nama: 'daftar',
            label: 'Tahun penting',
            jenis: 'daftar',
            sebutan: 'tahun',
            min: 1,
            maks: 6,
            isi: [
              { nama: 'tahun', label: 'Tahun', jenis: 'teks', wajib: true, maks: 10, contoh: '2017' },
              { nama: 'isi', label: 'Peristiwa', jenis: 'paragraf', wajib: true, maks: 200, baris: 2 },
            ],
          },
        ],
      },
      {
        kunci: 'profil.visimisi',
        judul: 'Visi dan misi',
        keterangan: 'Kosongkan kalau belum ada yang resmi. Bagian ini baru tampil di website setelah diisi.',
        halaman: '/profil/',
        sorot: '#visi-misi',
        bidang: [
          { nama: 'visi', label: 'Visi', jenis: 'paragraf', maks: 400, baris: 3 },
          {
            nama: 'misi',
            label: 'Misi',
            jenis: 'daftar',
            sebutan: 'misi',
            min: 0,
            maks: 8,
            isi: [{ nama: 'teks', label: 'Tulisan', jenis: 'teks', wajib: true, maks: 180 }],
          },
        ],
      },
      {
        kunci: 'profil.identitas',
        judul: 'Identitas perusahaan',
        keterangan: 'Daftar data resmi perusahaan. Nama perusahaan diambil otomatis dari menu Pengaturan Website.',
        halaman: '/profil/',
        sorot: '#identitas',
        bidang: [
          {
            nama: 'daftar',
            label: 'Data perusahaan',
            jenis: 'daftar',
            sebutan: 'data',
            min: 1,
            maks: 14,
            isi: [
              { nama: 'label', label: 'Nama data', jenis: 'teks', wajib: true, maks: 30, contoh: 'NIB' },
              { nama: 'isi', label: 'Isi', jenis: 'teks', wajib: true, maks: 140 },
            ],
          },
        ],
      },
      {
        kunci: 'profil.kantor',
        judul: 'Ajakan datang ke kantor',
        keterangan: 'Tulisan di atas peta kantor pada halaman Profil.',
        halaman: '/profil/',
        sorot: '#kantor',
        bidang: [judul(), deskripsi()],
      },
      google('profil', 'Profil', '/profil/'),
    ],
  },
  {
    id: 'kontak',
    nama: 'Kontak',
    keterangan: 'Kelola nomor telepon, WhatsApp, alamat, dan media sosial. Cukup diubah sekali di sini, seluruh website ikut berubah.',
    halaman: '/kontak/',
    bagian: [
      {
        kunci: 'kontak.info',
        judul: 'Nomor, alamat, dan jam kantor',
        keterangan: 'Dipakai di semua tombol WhatsApp, form penawaran, kartu kantor, dan bagian bawah website.',
        halaman: '/kontak/',
        sorot: '.kantor-wadah',
        jugaDi: 'semua halaman',
        bidang: [
          { nama: 'whatsapp', label: 'Nomor WhatsApp', jenis: 'telepon', wajib: true, contoh: '0813-2882-2001', bantuan: 'Semua tombol WhatsApp dan form penawaran mengirim pesan ke nomor ini.' },
          { nama: 'telepon', label: 'Nomor telepon', jenis: 'telepon', wajib: true, contoh: '0813-2882-2001', bantuan: 'Nomor yang tertulis di website. Boleh sama dengan nomor WhatsApp.' },
          { nama: 'surel', label: 'Email', jenis: 'surel', contoh: 'nama@perusahaan.com', bantuan: 'Kosongkan kalau tidak ingin ditampilkan.' },
          { nama: 'alamat', label: 'Alamat kantor', jenis: 'teks', wajib: true, maks: 120, contoh: 'Jl. Pramuka No.83, Pabrik, Wirun, Kec. Mojolaban' },
          { nama: 'kota', label: 'Kabupaten, provinsi, dan kode pos', jenis: 'teks', wajib: true, maks: 90, contoh: 'Kabupaten Sukoharjo, Jawa Tengah 57554' },
          { nama: 'jamKantor', label: 'Jam operasional', jenis: 'paragraf', wajib: true, maks: 160, baris: 2, contoh: 'Kantor buka Senin–Sabtu, 08.00–16.00.' },
          { nama: 'mapsUrl', label: 'Link Google Maps', jenis: 'tautan', wajib: true, bantuan: 'Buka lokasi kantor di Google Maps, lalu salin alamat di bagian atas browser atau tekan Bagikan dan salin linknya.' },
        ],
      },
      {
        kunci: 'kontak.medsos',
        judul: 'Media sosial',
        keterangan: 'Tampil di bagian bawah website. Yang kosong tidak ditampilkan.',
        halaman: '/kontak/',
        sorot: '.footer',
        jugaDi: 'semua halaman',
        bidang: ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'LinkedIn'].map((n) => ({
          nama: n.toLowerCase(),
          label: `Link ${n}`,
          jenis: 'tautan' as const,
          bantuan: n === 'Instagram' ? 'Buka akun perusahaan di browser, lalu salin alamatnya. Kosongkan yang tidak ada.' : undefined,
          contoh: n === 'Instagram' ? 'https://www.instagram.com/namaakun' : undefined,
        })),
      },
      kepala('kontak', 'Kontak', '/kontak/'),
      google('kontak', 'Kontak', '/kontak/'),
    ],
  },
  {
    id: 'artikel',
    nama: 'Artikel',
    keterangan: 'Tulis dan terbitkan artikel. Artikel yang terbit muncul di halaman Artikel website.',
    halaman: '/artikel/',
    bagian: [
      {
        kunci: 'artikel.hero',
        judul: 'Tulisan pembuka halaman Artikel',
        keterangan: 'Judul dan kalimat di bagian paling atas halaman Artikel.',
        halaman: '/artikel/',
        sorot: '.kepala',
        bidang: [judul(70), deskripsi('Kalimat pembuka', 260)],
      },
      {
        kunci: 'artikel.ajakan',
        judul: 'Ajakan di akhir artikel',
        keterangan: 'Ajakan menghubungi perusahaan setelah pembaca selesai membaca sebuah artikel.',
        halaman: '/artikel/',
        bidang: [judul(), deskripsi('Kalimat ajakan', 200)],
      },
      {
        kunci: 'artikel.kategori',
        judul: 'Kategori artikel',
        keterangan: 'Pilihan kategori saat menulis artikel. Kategori yang belum punya artikel tidak tampil di website.',
        halaman: '/artikel/',
        sorot: '#daftar',
        bidang: [
          {
            nama: 'daftar',
            label: 'Daftar kategori',
            jenis: 'daftar',
            sebutan: 'kategori',
            min: 1,
            maks: 12,
            isi: [{ nama: 'nama', label: 'Nama kategori', jenis: 'teks', wajib: true, maks: 40 }],
          },
        ],
      },
      google('artikel', 'Artikel', '/artikel/'),
    ],
  },
  {
    id: 'pengaturan',
    nama: 'Pengaturan Website',
    keterangan: 'Kelola nama perusahaan, logo, dan tulisan di bagian bawah website. Berlaku untuk semua halaman.',
    halaman: '/',
    bagian: [
      {
        kunci: 'pengaturan.identitas',
        judul: 'Nama dan logo',
        keterangan: 'Nama resmi dan logo perusahaan yang tampil di semua halaman.',
        halaman: '/',
        sorot: '.navbar',
        jugaDi: 'semua halaman',
        bidang: [
          { nama: 'nama', label: 'Nama perusahaan', jenis: 'teks', wajib: true, maks: 60, contoh: 'PT. Sukarno Putro Trans' },
          { nama: 'singkatan', label: 'Singkatan', jenis: 'teks', wajib: true, maks: 12, contoh: 'SPT' },
          foto('Logo berwarna', 'Tampil di atas latar terang. Gunakan gambar PNG tanpa latar belakang, bentuk memanjang.', 'logo'),
          foto('Logo putih', 'Tampil di atas latar gelap, misalnya bagian bawah website. Gunakan gambar PNG tanpa latar belakang.', 'logoTerang'),
          foto('Ikon di tab browser', 'Gambar kecil berbentuk persegi, misalnya bulatan logo SPT.', 'ikon'),
        ],
      },
      {
        kunci: 'pengaturan.footer',
        judul: 'Bagian bawah website',
        keterangan: 'Tulisan di bagian paling bawah semua halaman. Nomor dan alamatnya diambil dari menu Kontak.',
        halaman: '/',
        sorot: '.footer',
        jugaDi: 'semua halaman',
        bidang: [
          deskripsi('Penjelasan singkat perusahaan', 220),
          { nama: 'lokasi', label: 'Tulisan lokasi di pojok bawah', jenis: 'teks', maks: 60, contoh: 'Wirun, Mojolaban, Sukoharjo' },
        ],
      },
      {
        kunci: 'pengaturan.bagikan',
        judul: 'Gambar saat link dibagikan',
        keterangan: 'Gambar yang muncul saat link website dikirim lewat WhatsApp atau media sosial.',
        halaman: '/',
        bidang: [foto('Gambar', 'Foto mendatar. Gambar akan dipotong otomatis menjadi 1200 × 630 piksel.')],
      },
      {
        kunci: 'pengaturan.hilang',
        judul: 'Halaman tidak ditemukan',
        keterangan: 'Tampil kalau pengunjung membuka alamat yang salah atau sudah dihapus.',
        halaman: '/404/',
        bidang: [judul(60), deskripsi('Penjelasan', 220), foto('Foto')],
      },
    ],
  },
];

export const semuaBagian = menuKonten.flatMap((m) => m.bagian.map((b) => ({ ...b, menu: m })));
export const cariBagian = (kunci: string) => semuaBagian.find((b) => b.kunci === kunci);

export const jenisTruk = [
  { nilai: 'pikap', label: 'Pikap (bak terbuka)' },
  { nilai: 'box', label: 'Truk box' },
  { nilai: 'wingbox', label: 'Wingbox (dinding samping membuka)' },
];

const polaUkuran = { uji: /^\d+([.,]\d+)?(\s*[–-]\s*\d+([.,]\d+)?)?$/, pesan: 'Tulis angkanya saja, misalnya 18 atau 35–40.' };

export const bidangTruk: Bidang[] = [
  { nama: 'nama', label: 'Nama kendaraan', jenis: 'teks', wajib: true, maks: 30, contoh: 'CDD Long' },
  { nama: 'kategori', label: 'Kategori kendaraan', jenis: 'pilihan', wajib: true, pilihan: jenisTruk },
  { nama: 'volume', label: 'Volume bak (m³)', jenis: 'teks', maks: 12, contoh: '35–40', pola: polaUkuran, bantuan: 'Tulis angkanya saja. Kosongkan kalau tidak ada.' },
  { nama: 'kapasitas', label: 'Kapasitas muatan (ton)', jenis: 'teks', maks: 12, contoh: '10–12', pola: polaUkuran, bantuan: 'Tulis angkanya saja. Kalau kosong, di website tertulis “Tanyakan admin”.' },
  { nama: 'deskripsi', label: 'Deskripsi singkat', jenis: 'paragraf', wajib: true, maks: 160, baris: 2, contoh: 'Muatan besar dan berat untuk jarak jauh, sampai Bali.', bantuan: 'Jelaskan truk ini cocok untuk kiriman seperti apa.' },
  {
    nama: 'keunggulan',
    label: 'Keunggulan',
    jenis: 'daftar',
    sebutan: 'keunggulan',
    min: 0,
    maks: 3,
    isi: [{ nama: 'teks', label: 'Tulisan', jenis: 'teks', wajib: true, maks: 60 }],
  },
  { nama: 'foto', label: 'Foto utama', jenis: 'foto', bantuan: 'Foto mendatar dari samping truk paling jelas. Kalau kosong, website menampilkan gambar siluet truk.' },
  { nama: 'fotoContoh', label: 'Foto ini hanya contoh, bukan truk milik perusahaan', jenis: 'centang', bantuan: 'Kalau dicentang, website menampilkan tulisan “Contoh unit” di foto.' },
  {
    nama: 'galeri',
    label: 'Foto tambahan',
    jenis: 'daftar',
    sebutan: 'foto',
    min: 0,
    maks: 4,
    isi: [{ nama: 'foto', label: 'Foto', jenis: 'foto', wajib: true }],
  },
];

export const bidangArtikel: Bidang[] = [
  { nama: 'judul', label: 'Judul artikel', jenis: 'teks', wajib: true, maks: 90, contoh: 'Cara Memilih Truk Sesuai Muatan' },
  { nama: 'kategori', label: 'Kategori', jenis: 'pilihan', wajib: true, pilihan: [] },
  { nama: 'ringkasan', label: 'Ringkasan', jenis: 'paragraf', wajib: true, maks: 220, baris: 3, bantuan: 'Satu atau dua kalimat yang tampil di daftar artikel dan di bawah judul.' },
  { nama: 'foto', label: 'Foto utama', jenis: 'foto', wajib: true, bantuan: 'Tampil di daftar artikel dan di bagian atas tulisan. Gunakan foto mendatar.' },
  { nama: 'fotoKeterangan', label: 'Keterangan foto utama', jenis: 'teks', maks: 160, contoh: 'Truk sedang dimuat di gudang Sukoharjo.' },
  { nama: 'penulis', label: 'Penulis', jenis: 'teks', wajib: true, maks: 60 },
  { nama: 'tanggal', label: 'Tanggal terbit', jenis: 'tanggal', wajib: true },
  { nama: 'kataKunci', label: 'Kata kunci pencarian', jenis: 'teks', maks: 200, contoh: 'cdd, kubikasi, sewa truk', bantuan: 'Kata yang mungkin diketik pengunjung di kotak cari halaman Artikel. Pisahkan dengan koma.' },
  { nama: 'slug', label: 'Alamat artikel', jenis: 'teks', maks: 80, pola: { uji: /^[a-z0-9]+(-[a-z0-9]+)*$/, pesan: 'Pakai huruf kecil, angka, dan tanda hubung saja, misalnya cara-memilih-truk.' }, bantuan: 'Dibuat otomatis dari judul.' },
  { nama: 'seoJudul', label: 'Judul di Google', jenis: 'teks', maks: 70, bantuan: 'Kalau kosong, memakai judul artikel.' },
  { nama: 'seoDeskripsi', label: 'Penjelasan di Google', jenis: 'paragraf', maks: 170, baris: 3, bantuan: 'Kalau kosong, memakai ringkasan.' },
];

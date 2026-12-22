// Foto sementara dari Pexels (lisensi Pexels: bebas dipakai komersial, tanpa wajib atribusi)
// sampai perusahaan mengirim foto armada asli. Disimpan sendiri di public/foto/ sebagai WebP
// (metadata dibuang, nopol dan nama perusahaan lain dikaburkan). SEMUA perlu diganti foto SPT sendiri.
// Sumber: pexels.com/photo/<id>
//   hero-truk 5696170 · tentang 6940962 · layanan 37389217 · armada 9309636
//   profil 36136848 · kontak 37579294 · cta 11448562
// hero-truk-depan = potongan badan truk di atas cakrawala, ditumpuk tepat di atas hero-truk
// supaya judul bisa lewat di belakang atap truk saat halaman digulir.
export interface Foto {
  src: string;
  srcset: string;
  w: number;
  h: number;
  alt: string;
}
const buat = (nama: string, w: number, h: number, alt: string, kecil = 900): Foto => ({
  src: `/foto/${nama}.webp`,
  srcset: `/foto/${nama}-s.webp ${kecil}w, /foto/${nama}.webp ${w}w`,
  w,
  h,
  alt,
});
export const foto = {
  hero: {
    src: '/foto/hero-truk-2000.webp',
    srcset: '/foto/hero-truk-1100.webp 1100w, /foto/hero-truk-2000.webp 2000w',
    srcDepan: '/foto/hero-truk-depan-2000.webp',
    srcsetDepan: '/foto/hero-truk-depan-1100.webp 1100w, /foto/hero-truk-depan-2000.webp 2000w',
    w: 2000,
    h: 1800,
    alt: 'Truk box merah melaju di jalan raya saat mendung',
  },
  tentang: buat('tentang', 1200, 800, 'Truk box putih melaju di tikungan jalan yang diapit pepohonan'),
  armada: buat('armada', 2000, 1200, 'Dua truk box putih terparkir di halaman yang teduh'),
  layanan: buat('layanan', 1600, 1200, 'Truk gandeng menunggu di area bongkar muat gudang'),
  profil: buat('profil', 2000, 1333, 'Truk-truk melaju di jalan pesisir dengan latar perbukitan'),
  kontak: buat('kontak', 2000, 1333, 'Truk box melintas di terowongan jalan raya'),
  cta: buat('cta', 2000, 1146, 'Truk kontainer melintas di bawah jalan layang'),
};

// Foto contoh per jenis truk di kartu armada (dipotong 16:9, 1200×675 dan 640×360 "-s", di public/foto/armada/).
// Bukan unit SPT: ganti dengan foto armada sendiri begitu tersedia.
// Sumber: Unsplash (bingfeng 1578766049497, cdd-standar 1760035434884, cdd-long 1601467995997,
// fuso-long 1757782631020), Pexels (fuso-standar 28158703), Wikimedia Commons (wingbox, CC BY-SA 4.0,
// "Mitsubishi Fuso Super Great Wingbox N 8698 UV 15 07 2026.jpg", dipotong, nopol dikaburkan).
export interface FotoUnit {
  src: string;
  alt: string;
  /** wajib tampil bila lisensinya meminta atribusi */
  kredit?: { teks: string; url: string };
}
export const fotoUnit: Record<string, FotoUnit> = {
  bingfeng: { src: '/foto/armada/bingfeng.webp', alt: 'Pikap bak terbuka putih terparkir di bawah atap' },
  'cdd-standar': { src: '/foto/armada/cdd-standar.webp', alt: 'Truk box engkel berkabin merah, tampak samping' },
  'cdd-long': { src: '/foto/armada/cdd-long.webp', alt: 'Truk box putih bak panjang, tampak samping' },
  'fuso-standar': { src: '/foto/armada/fuso-standar.webp', alt: 'Truk box putih ukuran sedang di tepi jalan, tampak samping' },
  'fuso-long': { src: '/foto/armada/fuso-long.webp', alt: 'Truk box besar berkabin putih melaju di jalan kota' },
  wingbox: {
    src: '/foto/armada/wingbox.webp',
    alt: 'Truk wingbox tiga sumbu melaju di jalan raya',
    kredit: {
      teks: 'Foto: Muhamad Dhauvir Arkan, CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Mitsubishi_Fuso_Super_Great_Wingbox_N_8698_UV_15_07_2026.jpg',
    },
  },
};

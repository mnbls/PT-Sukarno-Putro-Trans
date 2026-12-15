// Foto sementara dari Pexels (lisensi Pexels: bebas dipakai komersial, tanpa wajib atribusi)
// sampai perusahaan mengirim foto armada asli. Disimpan sendiri di public/foto/ (metadata dibuang).
// Sumber: pexels.com/photo/<id>
//   hero 11448562 · tentang 6940962 · layanan 37389217 · armada 9309636
//   profil 36136848 · kontak 37579294 · cta 5696170
export const foto = {
  hero: { src: '/foto/hero.jpg', alt: 'Truk kontainer melintas di bawah jalan layang' },
  tentang: { src: '/foto/tentang.jpg', alt: 'Truk box putih melaju di tikungan jalan yang diapit pepohonan' },
  armada: { src: '/foto/armada.jpg', alt: 'Dua truk box putih terparkir di halaman yang teduh' },
  layanan: { src: '/foto/layanan.jpg', alt: 'Truk gandeng menunggu di area bongkar muat gudang' },
  profil: { src: '/foto/profil.jpg', alt: 'Truk-truk melaju di jalan pesisir dengan latar perbukitan' },
  kontak: { src: '/foto/kontak.jpg', alt: 'Truk box melintas di terowongan jalan raya' },
  cta: { src: '/foto/cta.jpg', alt: 'Truk box merah melaju di jalan raya saat mendung' },
};

// Foto contoh per jenis truk di kartu armada (dipotong 16:9, 1200×675, di public/foto/armada/).
// Bukan unit SPT: ganti dengan foto armada sendiri begitu tersedia.
// Sumber: Unsplash (bingfeng 1578766049497, cdd-standar 1760035434884, cdd-long 1601467995997,
// fuso-long 1757782631020), Pexels (fuso-standar 28158703), Wikimedia Commons (wingbox, CC BY-SA 4.0,
// "Mitsubishi Fuso Super Great Wingbox N 8698 UV 15 07 2026.jpg", dipotong).
export interface FotoUnit {
  src: string;
  alt: string;
  /** wajib tampil bila lisensinya meminta atribusi */
  kredit?: { teks: string; url: string };
}
export const fotoUnit: Record<string, FotoUnit> = {
  bingfeng: { src: '/foto/armada/bingfeng.jpg', alt: 'Pikap bak terbuka putih terparkir di bawah atap' },
  'cdd-standar': { src: '/foto/armada/cdd-standar.jpg', alt: 'Truk box engkel berkabin merah, tampak samping' },
  'cdd-long': { src: '/foto/armada/cdd-long.jpg', alt: 'Truk box putih bak panjang, tampak samping' },
  'fuso-standar': { src: '/foto/armada/fuso-standar.jpg', alt: 'Truk box putih ukuran sedang di tepi jalan, tampak samping' },
  'fuso-long': { src: '/foto/armada/fuso-long.jpg', alt: 'Truk box besar berkabin putih melaju di jalan kota' },
  wingbox: {
    src: '/foto/armada/wingbox.jpg',
    alt: 'Truk wingbox tiga sumbu melaju di jalan raya',
    kredit: {
      teks: 'Foto: Muhamad Dhauvir Arkan, CC BY-SA 4.0',
      url: 'https://commons.wikimedia.org/wiki/File:Mitsubishi_Fuso_Super_Great_Wingbox_N_8698_UV_15_07_2026.jpg',
    },
  },
};

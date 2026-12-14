// Foto sementara dari Unsplash (lisensi bebas pakai) sampai perusahaan mengirim foto armada asli.
// Ganti URL di sini, atau nanti pindahkan ke Sanity, saat foto SPT sudah ada.
const u = (id: string, w = 2000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const foto = {
  hero: { src: u('1611746351408-c0a1346be8e8'), alt: 'Truk box melintas di jalan berkelok di antara perbukitan' },
  tentang: { src: u('1789148275429-b89fb13e548c', 1200), alt: 'Truk box putih terparkir di jalan tanah di depan deretan warung' },
  armada: { src: u('1601467995997-ac1ae9a8fff4'), alt: 'Truk box putih terparkir di samping gedung putih' },
  layanan: { src: u('1766785368863-f2188a8c8b32'), alt: 'Dua truk melaju di jalan raya saat senja' },
  profil: { src: u('1760035434884-f77dc4ce45af'), alt: 'Truk box merah di samping bangunan putih' },
  kontak: { src: u('1569924291145-12a05f455966'), alt: 'Truk-truk melintas di bawah jalan layang' },
  cta: { src: u('1528797249377-0257bfb1a183', 1200), alt: 'Truk melaju di jalan lembah yang hijau' },
};

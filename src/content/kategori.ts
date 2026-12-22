// Kategori artikel. Kunci dipakai di frontmatter dan alamat (/artikel/?kategori=...), nilai tampil di halaman.
// Kategori tanpa artikel terbit otomatis tidak ditampilkan.
export const kategoriArtikel = {
  'transportasi-logistik': 'Transportasi & Logistik',
  'tips-pengiriman': 'Tips Pengiriman',
  'armada-kendaraan': 'Armada & Kendaraan',
  'informasi-perusahaan': 'Informasi Perusahaan',
  'edukasi-bisnis': 'Edukasi Bisnis',
} as const;

export type KategoriArtikel = keyof typeof kategoriArtikel;

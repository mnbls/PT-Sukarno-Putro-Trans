// Konten bawaan dari wawancara (2026) dan Google Maps. Bila project Sanity sudah aktif,
// isian di Studio menimpa nilai di sini (lihat src/lib/cms.ts).

export interface Kontak {
  namaPerusahaan: string;
  singkatan: string;
  telepon: string; // format lokal, mis. 0851-7418-4774
  alamat: string;
  kota: string;
  jamKantor: string;
  email?: string;
  mapsUrl: string;
  lat: number;
  lng: number;
}

export interface Truk {
  id: string;
  nama: string;
  volume?: string; // m³
  kapasitas?: string; // ton
  cocokUntuk: string;
  panjang: number; // meter, perkiraan untuk siluet berskala
  tinggi: number; // meter, tinggi bak
  bentuk: 'pikap' | 'box' | 'wingbox';
  sumbu: 2 | 3;
}

export const kontakBawaan: Kontak = {
  namaPerusahaan: 'PT. Sukarno Putro Trans',
  singkatan: 'SPT',
  telepon: '0851-7418-4774',
  alamat: 'Jl. Pramuka No.83, Pabrik, Wirun, Kec. Mojolaban',
  kota: 'Kabupaten Sukoharjo, Jawa Tengah 57554',
  jamKantor: 'Kantor tutup pukul 16.00. Order dan pemantauan dilayani 24 jam.',
  mapsUrl: 'https://www.google.com/maps/place/PT.+SUKARNO+PUTRO+TRANS/@-7.5950844,110.8497585,17z',
  lat: -7.5950844,
  lng: 110.8497585,
};

export const armadaBawaan: Truk[] = [
  {
    id: 'bingfeng',
    nama: 'Bingfeng',
    kapasitas: '1–1,5',
    cocokUntuk: 'Kiriman kecil yang perlu cepat jalan dan lewat jalan sempit.',
    panjang: 4.6,
    tinggi: 1.6,
    bentuk: 'pikap',
    sumbu: 2,
  },
  {
    id: 'cdd-standar',
    nama: 'CDD Standar',
    volume: '18',
    kapasitas: '5',
    cocokUntuk: 'Muatan sedang antarkota, mudah masuk kawasan pabrik dan gudang.',
    panjang: 6.4,
    tinggi: 2.1,
    bentuk: 'box',
    sumbu: 2,
  },
  {
    id: 'cdd-long',
    nama: 'CDD Long',
    volume: '25',
    cocokUntuk: 'Barang ringan tapi makan tempat, seperti kardus dan kemasan.',
    panjang: 7.4,
    tinggi: 2.2,
    bentuk: 'box',
    sumbu: 2,
  },
  {
    id: 'fuso-standar',
    nama: 'Fuso Standar',
    volume: '35–40',
    cocokUntuk: 'Kiriman rutin pabrik dalam jumlah besar ke kota-kota di Jawa.',
    panjang: 8.6,
    tinggi: 2.5,
    bentuk: 'box',
    sumbu: 2,
  },
  {
    id: 'fuso-long',
    nama: 'Fuso Long',
    volume: '40–46',
    kapasitas: '10–12',
    cocokUntuk: 'Muatan besar dan berat untuk jarak jauh, sampai Bali.',
    panjang: 9.6,
    tinggi: 2.6,
    bentuk: 'box',
    sumbu: 2,
  },
  {
    id: 'wingbox',
    nama: 'Wingbox Tronton',
    volume: '50',
    kapasitas: '18',
    cocokUntuk: 'Muatan terbesar dengan bongkar muat dari samping.',
    panjang: 11.8,
    tinggi: 2.7,
    bentuk: 'wingbox',
    sumbu: 3,
  },
];

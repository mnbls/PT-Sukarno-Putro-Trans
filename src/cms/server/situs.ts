// Isi website untuk satu permintaan halaman. Middleware menaruhnya di Astro.locals.situs,
// jadi komponen cukup membaca `Astro.locals.situs` dan tidak tahu asalnya dari database atau bawaan.
import { isiBawaan, type DataArtikel, type DataTruk, type IsiSitus, type KunciIsi } from '../bawaan/isi.ts';
import { db } from './db.ts';
import { susunArtikel, type Artikel } from './artikel.ts';

export interface Foto {
  id: string;
  src: string;
  srcset: string;
  /** ukuran terkecil, untuk gambar kecil */
  kecil: string;
  w: number;
  h: number;
  alt: string;
  og?: string;
  ikon?: string;
  kredit?: { teks: string; url: string };
}
export interface Truk {
  id: string;
  nama: string;
  volume?: string;
  kapasitas?: string;
  cocokUntuk: string;
  keunggulan: string[];
  foto?: Foto;
  fotoContoh: boolean;
  galeri: Foto[];
  /** gambar pengganti saat belum ada foto */
  siluet: { panjang: number; tinggi: number; bentuk: DataTruk['kategori']; sumbu: 2 | 3 };
}
export interface Kontak {
  namaPerusahaan: string;
  singkatan: string;
  telepon: string;
  whatsapp: string;
  alamat: string;
  kota: string;
  jamKantor: string;
  email?: string;
  mapsUrl: string;
  lat?: number;
  lng?: number;
  medsos: { nama: string; url: string }[];
}
export interface Situs {
  isi: IsiSitus;
  armada: Truk[];
  kontak: Kontak;
  foto(id: string): Foto;
  artikel(): Promise<Artikel[]>;
  /** halaman sedang dilihat dari dashboard */
  pratinjau?: { sorot?: string };
}

/** Perubahan yang belum disimpan, untuk pratinjau */
export type Ganti =
  | { jenis: 'isi'; kunci: KunciIsi; data: object }
  | { jenis: 'armada'; id: string; data: DataTruk }
  | { jenis: 'artikel'; id: string; data: DataArtikel };

export type BarisFoto = { id: string; alt: string; w: number; h: number; ukuran: [number, string][]; og?: string | null; ikon?: string | null; kreditTeks?: string | null; kreditUrl?: string | null };

export const jadiFoto = (f: BarisFoto): Foto => ({
  id: f.id,
  src: f.ukuran[f.ukuran.length - 1][1],
  srcset: f.ukuran.map(([w, u]) => `${u} ${w}w`).join(', '),
  kecil: f.ukuran[0][1],
  w: f.w,
  h: f.h,
  alt: f.alt,
  og: f.og ?? undefined,
  ikon: f.ikon ?? undefined,
  kredit: f.kreditTeks ? { teks: f.kreditTeks, url: f.kreditUrl || '' } : undefined,
});
const fotoKosong: Foto = { id: '', src: '/foto/kosong.svg', srcset: '/foto/kosong.svg 1200w', kecil: '/foto/kosong.svg', w: 1200, h: 750, alt: '' };

const siluet: Record<DataTruk['kategori'], Truk['siluet']> = {
  pikap: { panjang: 8.6, tinggi: 1.6, bentuk: 'pikap', sumbu: 2 },
  box: { panjang: 8.6, tinggi: 2.4, bentuk: 'box', sumbu: 2 },
  wingbox: { panjang: 8.6, tinggi: 2.7, bentuk: 'wingbox', sumbu: 3 },
};

/** Titik peta dari link Google Maps, kalau tertulis di link-nya */
export function titikPeta(url: string): { lat?: number; lng?: number } {
  const m = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ?? url.match(/[@=](-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
  return m ? { lat: Number(m[1]), lng: Number(m[2]) } : {};
}

const namaMedsos: Record<string, string> = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn' };

interface Mentah {
  isi: Record<string, object>;
  armada: { id: string; data: DataTruk }[];
  foto: BarisFoto[];
}
async function bacaDatabase(): Promise<Mentah> {
  const k = db;
  const [isi, armada, foto] = await k.batch(
    [
      `SELECT kunci, data FROM isi`,
      `SELECT id, data FROM armada WHERE dihapus IS NULL AND tampil = 1 ORDER BY urutan, id`,
      `SELECT id, alt, w, h, ukuran, og, ikon, kredit_teks AS kreditTeks, kredit_url AS kreditUrl FROM foto`,
    ]);
  return {
    isi: Object.fromEntries(isi.rows.map((r) => [r.kunci, JSON.parse(String(r.data))])),
    armada: armada.rows.map((r) => ({ id: String(r.id), data: JSON.parse(String(r.data)) })),
    foto: foto.rows.map((r) => ({ ...(r as unknown as BarisFoto), ukuran: JSON.parse(String(r.ukuran)) })),
  };
}

/** Data artikel yang boleh dilihat pengunjung */
async function bacaArtikel(): Promise<{ id: string; unggulan: boolean; diubah: string; data: DataArtikel }[]> {
  const { rows } = await db.execute(`SELECT id, unggulan, diubah, data FROM artikel WHERE dihapus IS NULL AND status = 'terbit' ORDER BY tanggal DESC, dibuat DESC, id`);
  return rows.map((r) => ({ id: String(r.id), unggulan: r.unggulan === 1, diubah: String(r.diubah), data: JSON.parse(String(r.data)) }));
}

export async function muatSitus(ganti?: Ganti): Promise<Situs> {
  const mentah: Mentah = await bacaDatabase();
  if (ganti?.jenis === 'isi') mentah.isi[ganti.kunci] = ganti.data;
  if (ganti?.jenis === 'armada') {
    const ada = mentah.armada.find((t) => t.id === ganti.id);
    if (ada) ada.data = ganti.data;
    else mentah.armada.push({ id: ganti.id, data: ganti.data });
  }

  const isi = Object.fromEntries(Object.entries(isiBawaan).map(([k, v]) => [k, { ...v, ...mentah.isi[k] }])) as IsiSitus;
  const peta = new Map(mentah.foto.map((f) => [f.id, jadiFoto(f)]));
  const foto = (id: string) => peta.get(id) ?? fotoKosong;
  const info = isi['kontak.info'];
  const identitas = isi['pengaturan.identitas'];

  return {
    isi,
    foto,
    armada: mentah.armada.map(({ id, data: d }) => ({
      id,
      nama: d.nama,
      volume: d.volume || undefined,
      kapasitas: d.kapasitas || undefined,
      cocokUntuk: d.deskripsi,
      keunggulan: (d.keunggulan ?? []).map((k) => k.teks),
      foto: d.foto ? peta.get(d.foto) : undefined,
      fotoContoh: d.fotoContoh,
      galeri: (d.galeri ?? []).flatMap((g) => peta.get(g.foto) ?? []),
      siluet: siluet[d.kategori] ?? siluet.box,
    })),
    kontak: {
      namaPerusahaan: identitas.nama,
      singkatan: identitas.singkatan,
      telepon: info.telepon,
      whatsapp: info.whatsapp,
      alamat: info.alamat,
      kota: info.kota,
      jamKantor: info.jamKantor,
      email: info.surel || undefined,
      mapsUrl: info.mapsUrl,
      ...titikPeta(info.mapsUrl),
      medsos: Object.entries(isi['kontak.medsos']).filter(([, url]) => url).map(([n, url]) => ({ nama: namaMedsos[n] ?? n, url })),
    },
    async artikel() {
      const baris = await bacaArtikel();
      if (ganti?.jenis === 'artikel') {
        const i = baris.findIndex((b) => b.id === ganti.id);
        const baru = { id: ganti.id, unggulan: i >= 0 && baris[i].unggulan, diubah: new Date().toISOString(), data: ganti.data };
        if (i >= 0) baris[i] = baru;
        else baris.unshift(baru);
      }
      return susunArtikel(baris, isi['artikel.kategori'].daftar, foto);
    },
  };
}

/** Paragraf dipisah satu baris kosong */
export const paragraf = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

// Data untuk halaman dashboard.
import { bidangTruk, cariBagian, menuKonten } from '../skema.ts';
import { isiBawaan, type DataArtikel, type DataTruk, type KunciIsi } from '../bawaan/isi.ts';
import { pemakaianFoto } from './foto.ts';
import { db } from './db.ts';

export interface FotoAdmin {
  id: string;
  nama: string;
  alt: string;
  w: number;
  h: number;
  ukuran: [number, string][];
  kreditTeks: string | null;
  kreditUrl: string | null;
  besar: number | null;
  dipakai: string[];
}
export async function semuaFoto(): Promise<FotoAdmin[]> {
  const [{ rows }, dipakai] = await Promise.all([
    db.execute(`SELECT id, nama, alt, w, h, ukuran, kredit_teks AS kreditTeks, kredit_url AS kreditUrl, besar FROM foto ORDER BY dibuat DESC, rowid`),
    pemakaianFoto(),
  ]);
  return rows.map((r) => ({ ...(r as unknown as FotoAdmin), ukuran: JSON.parse(String(r.ukuran)), dipakai: dipakai[String(r.id)] ?? [] }));
}

export async function isiBagian(kunci: string) {
  const { rows } = await db.execute({ sql: `SELECT data, diubah, oleh FROM isi WHERE kunci = ?`, args: [kunci] });
  const bawaan = isiBawaan[kunci as KunciIsi];
  return rows[0]
    ? { data: { ...bawaan, ...JSON.parse(String(rows[0].data)) }, versi: String(rows[0].diubah), oleh: String(rows[0].oleh ?? '') }
    : { data: bawaan, versi: null, oleh: '' };
}
export async function waktuBagian(): Promise<Record<string, string>> {
  const { rows } = await db.execute(`SELECT kunci, diubah FROM isi`);
  return Object.fromEntries(rows.map((r) => [String(r.kunci), String(r.diubah)]));
}

export interface TrukAdmin {
  id: string;
  tampil: boolean;
  versi: string;
  dihapus: string | null;
  data: DataTruk;
}
export async function semuaTruk(): Promise<TrukAdmin[]> {
  const { rows } = await db.execute(`SELECT id, tampil, diubah, dihapus, data FROM armada ORDER BY urutan, id`);
  return rows.map((r) => ({ id: String(r.id), tampil: r.tampil === 1, versi: String(r.diubah), dihapus: r.dihapus as string | null, data: JSON.parse(String(r.data)) }));
}

export interface ArtikelAdmin {
  id: string;
  status: 'draf' | 'terbit';
  unggulan: boolean;
  versi: string;
  oleh: string;
  dihapus: string | null;
  data: Omit<DataArtikel, 'isi'> & { isi?: string };
}
const jadiArtikel = (r: Record<string, unknown>, denganIsi: boolean): ArtikelAdmin => {
  const { isi, ...data } = JSON.parse(String(r.data)) as DataArtikel;
  return {
    id: String(r.id), status: r.status as ArtikelAdmin['status'], unggulan: r.unggulan === 1, versi: String(r.diubah), oleh: String(r.oleh ?? ''), dihapus: r.dihapus as string | null,
    data: denganIsi ? { ...data, isi } : data,
  };
};
export async function semuaArtikel(): Promise<ArtikelAdmin[]> {
  const { rows } = await db.execute(`SELECT * FROM artikel ORDER BY tanggal DESC, dibuat DESC, id`);
  return rows.map((r) => jadiArtikel(r, false));
}
export async function satuArtikel(id: string): Promise<ArtikelAdmin | undefined> {
  const { rows } = await db.execute({ sql: `SELECT * FROM artikel WHERE id = ? AND dihapus IS NULL`, args: [id] });
  return rows[0] && jadiArtikel(rows[0], true);
}
export const kategoriArtikel = async () => (await isiBagian('artikel.kategori')).data.daftar as { id: string; nama: string }[];

export interface Kegiatan {
  id: number;
  jenis: string;
  objek: string;
  judul: string;
  aksi: string;
  waktu: string;
  oleh: string | null;
}
export async function ringkasan() {
  const [riwayat, truk, artikel, kontak, medsos, visi] = await Promise.all([
    db.execute(`SELECT id, jenis, objek, judul, aksi, waktu, oleh FROM riwayat ORDER BY id DESC LIMIT 8`),
    semuaTruk(),
    semuaArtikel(),
    isiBagian('kontak.info'),
    isiBagian('kontak.medsos'),
    isiBagian('profil.visimisi'),
  ]);
  const ada = truk.filter((t) => !t.dihapus);
  const tulisan = artikel.filter((a) => !a.dihapus);
  // Hal yang membuat website lebih lengkap dan bisa dikerjakan langsung dari sini
  const tanpaKapasitas = ada.filter((t) => t.tampil && !t.data.kapasitas);
  const fotoContoh = ada.filter((t) => t.tampil && (t.data.fotoContoh || !t.data.foto));
  const saran = [
    fotoContoh.length && { teks: `${fotoContoh.length} truk masih memakai foto contoh. Ganti dengan foto truk sendiri.`, href: '/admin/armada/' },
    ...tanpaKapasitas.map((t) => ({ teks: `Kapasitas muatan ${t.data.nama} belum diisi.`, href: `/admin/armada/truk/${t.id}/` })),
    !kontak.data.surel && { teks: 'Email perusahaan belum diisi.', href: '/admin/kontak/info/' },
    !Object.values(medsos.data).some(Boolean) && { teks: 'Belum ada link media sosial.', href: '/admin/kontak/medsos/' },
    !visi.data.visi && { teks: 'Visi dan misi perusahaan belum diisi.', href: '/admin/profil/visimisi/' },
  ].filter(Boolean) as { teks: string; href: string }[];
  return {
    armada: ada.filter((t) => t.tampil).length,
    armadaSembunyi: ada.filter((t) => !t.tampil).length,
    terbit: tulisan.filter((a) => a.status === 'terbit').length,
    draf: tulisan.filter((a) => a.status === 'draf').map((a) => ({ id: a.id, judul: a.data.judul })),
    kegiatan: riwayat.rows.map((r) => ({ ...(r as unknown as Kegiatan) })),
    saran,
  };
}

export async function semuaPengguna() {
  const { rows } = await db.execute(`SELECT id, nama, surel, peran, aktif, terakhir_masuk AS terakhirMasuk FROM pengguna ORDER BY dibuat`);
  return rows.map((r) => ({ id: String(r.id), nama: String(r.nama), surel: String(r.surel), peran: String(r.peran), aktif: r.aktif === 1, terakhirMasuk: r.terakhirMasuk as string | null }));
}

export const cariMenu = (id?: string) => menuKonten.find((m) => m.id === id);
/** Alamat bagian di dashboard: beranda.hero → /admin/beranda/hero/ */
export const bagianDariAlamat = (menu: string, ekor: string) => cariMenu(menu)?.bagian.find((b) => b.kunci.split('.')[1] === ekor);
export { bidangTruk, cariBagian };

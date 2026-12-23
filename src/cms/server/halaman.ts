// Halaman website dibuat sekali, lalu hasil jadinya disimpan di database. Pengunjung menerima hasil
// jadi itu, sehingga server hampir tidak bekerja. Setiap ada yang disimpan di CMS, nomor versinya
// naik dan halaman lama tidak dipakai lagi; halaman baru dibuat saat pertama kali dibuka.
import { db } from './db.ts';

declare const __BUILD__: string;
const TETAP = new Set(['/', '/armada/', '/layanan/', '/profil/', '/kontak/', '/artikel/', '/sitemap-index.xml', '/sitemap-0.xml']);
/** Semua alamat yang tidak ada berbagi satu halaman jadi */
export const TIDAK_ADA = '/404/';

export interface HalamanJadi {
  /** alamat yang dipakai untuk menyimpan; TIDAK_ADA bila halamannya memang tidak ada */
  jalur: string;
  versi: string;
  jadi?: { isi: string; status: number; tipe: string };
}
export async function cariHalaman(pathname: string): Promise<HalamanJadi> {
  const slug = pathname.match(/^\/artikel\/([a-z0-9-]+)\/$/)?.[1];
  const { rows } = await db.execute({
    sql: `WITH tuju AS (
        SELECT CASE WHEN ? = 1 OR EXISTS (SELECT 1 FROM artikel WHERE slug = ? AND status = 'terbit' AND dihapus IS NULL) THEN ? ELSE '${TIDAK_ADA}' END AS jalur,
          ? || '-' || (SELECT nilai FROM meta WHERE kunci = 'versi') AS versi)
      SELECT t.jalur, t.versi, h.isi, h.status, h.tipe FROM tuju t LEFT JOIN halaman h ON h.jalur = t.jalur AND h.versi = t.versi`,
    args: [TETAP.has(pathname) ? 1 : 0, slug ?? '', pathname, __BUILD__],
  });
  const r = rows[0];
  return { jalur: String(r.jalur), versi: String(r.versi), jadi: r.isi === null ? undefined : { isi: String(r.isi), status: Number(r.status), tipe: String(r.tipe) } };
}
export const simpanHalaman = (h: HalamanJadi, isi: string, status: number, tipe: string) =>
  db.execute({ sql: `INSERT OR REPLACE INTO halaman (jalur, versi, status, tipe, isi) VALUES (?,?,?,?,?)`, args: [h.jalur, h.versi, status, tipe, isi] });

/** Dipanggil setelah ada yang disimpan: semua halaman dibuat ulang saat dibuka berikutnya */
export const segarkan = () => db.execute(`UPDATE meta SET nilai = CAST(nilai AS INTEGER) + 1 WHERE kunci = 'versi'`);

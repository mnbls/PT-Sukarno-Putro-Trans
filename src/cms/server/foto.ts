// Media Foto: menerima foto yang sudah dikecilkan browser, menyimpannya di KV, dan melacak pemakaiannya.
import { env } from 'cloudflare:workers';
import { bidangArtikel, bidangTruk, semuaBagian } from '../skema.ts';
import { isiBawaan, type KunciIsi } from '../bawaan/isi.ts';
import { fotoDipakai, type Data } from '../periksa.ts';
import { db, idBaru, kini } from './db.ts';

/** Semua ukuran satu foto dalam satu kali kirim */
export const MAKS_UNGGAH = 12 * 1024 * 1024;
export const TIPE: Record<string, string> = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };

export class FotoDitolak extends Error {}

/** Jenis berkas dilihat dari isinya, bukan dari namanya */
function jenis(b: Uint8Array): string | undefined {
  const teks = (i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (teks(0, 8) === '\x89PNG\r\n\x1a\n') return 'png';
  if (teks(0, 4) === 'RIFF' && teks(8, 4) === 'WEBP') return 'webp';
}

/** Unggah foto baru, atau ganti gambar foto lama (`id`) di semua tempat pemakaiannya */
export async function simpanFoto(form: FormData, nama: string, oleh: string, id?: string): Promise<string> {
  const [w, h] = ['w', 'h'].map((k) => Number(form.get(k)));
  const berkas = form.getAll('berkas').filter((f): f is File => f instanceof File);
  if (!(w >= 32 && h >= 32 && w <= 2000 && h <= 20_000)) throw new FotoDitolak('Foto ini terlalu kecil atau tidak bisa dibaca. Gunakan foto yang lebih besar.');
  const isi = await Promise.all(
    berkas.map(async (f) => {
      const data = await f.arrayBuffer();
      const [, dasar, akhiran] = f.name.match(/^(\d{2,4}|bagikan|ikon)\.(webp|jpg|png)$/) ?? [];
      if (!dasar || jenis(new Uint8Array(data, 0, Math.min(16, data.byteLength))) !== akhiran) throw new FotoDitolak('Berkas ini tidak bisa dibaca sebagai foto. Gunakan foto berformat JPG, PNG, atau WebP.');
      return { dasar, nama: f.name, data };
    }),
  );
  const ukuran = isi.filter((b) => /^\d/.test(b.dasar)).sort((a, b) => Number(a.dasar) - Number(b.dasar));
  const [bagikan, ikon] = ['bagikan', 'ikon'].map((n) => isi.find((b) => b.dasar === n));
  if (!ukuran.length || ukuran.length > 3 || Number(ukuran[ukuran.length - 1].dasar) !== w || !bagikan || !ikon || isi.length !== ukuran.length + 2)
    throw new FotoDitolak('Foto tidak terkirim lengkap. Muat ulang halaman, lalu unggah lagi.');

  const fotoId = id ?? idBaru();
  // Alamat selalu baru supaya browser tidak menampilkan gambar lama dari simpanannya
  const awalan = `${fotoId}-${idBaru().slice(0, 6)}`;
  const lama = id ? await berkasFoto(id) : [];
  await Promise.all(isi.map((b) => env.FOTO.put(`${awalan}/${b.nama}`, b.data)));
  const alamat = (n: string) => `/media/${awalan}/${n}`;
  const kolom = [nama, w, h, JSON.stringify(ukuran.map((b) => [Number(b.dasar), alamat(b.nama)])), alamat(bagikan.nama), alamat(ikon.nama), ukuran[ukuran.length - 1].data.byteLength, kini(), oleh, fotoId];
  await db.execute({
    sql: id
      ? `UPDATE foto SET nama = ?, w = ?, h = ?, ukuran = ?, og = ?, ikon = ?, besar = ?, kredit_teks = NULL, kredit_url = NULL, dibuat = ?, oleh = ? WHERE id = ?`
      : `INSERT INTO foto (nama, w, h, ukuran, og, ikon, besar, dibuat, oleh, id) VALUES (?,?,?,?,?,?,?,?,?,?)`,
    args: kolom,
  });
  await buangBerkas(lama);
  return fotoId;
}
/** Nama berkas satu foto di KV. Foto awal website tersimpan di public/foto, jadi tidak ada di sini. */
export async function berkasFoto(id: string): Promise<string[]> {
  const { rows } = await db.execute({ sql: `SELECT ukuran, og, ikon FROM foto WHERE id = ?`, args: [id] });
  if (!rows[0]) return [];
  return [...JSON.parse(String(rows[0].ukuran)).map((u: [number, string]) => u[1]), rows[0].og, rows[0].ikon].filter((u) => String(u).startsWith('/media/')).map((u) => String(u).slice(7));
}
export const buangBerkas = (nama: string[]) => Promise.all(nama.map((n) => env.FOTO.delete(n)));

/** id foto → daftar tempat pemakaian, mis. "Beranda: Foto dan judul utama" */
export async function pemakaianFoto(): Promise<Record<string, string[]>> {
  const [isi, armada, artikel] = await db.batch(
    [`SELECT kunci, data FROM isi`, `SELECT data, dihapus FROM armada`, `SELECT data, dihapus FROM artikel`]);
  const simpanan = new Map(isi.rows.map((r) => [String(r.kunci), JSON.parse(String(r.data)) as Data]));
  const hasil: Record<string, string[]> = {};
  const catat = (id: string, tempat: string) => {
    if (!(hasil[id] ??= []).includes(tempat)) hasil[id].push(tempat);
  };
  for (const b of semuaBagian) {
    const data = { ...(isiBawaan[b.kunci as KunciIsi] as Data), ...simpanan.get(b.kunci) };
    fotoDipakai(b.bidang, data).forEach((id) => catat(id, `${b.menu.nama}: ${b.judul}`));
  }
  for (const r of armada.rows) {
    const d = JSON.parse(String(r.data));
    fotoDipakai(bidangTruk, d).forEach((id) => catat(id, `Armada: ${d.nama}${r.dihapus ? ' (baru dihapus)' : ''}`));
  }
  for (const r of artikel.rows) {
    const d = JSON.parse(String(r.data));
    const diIsi = [...String(d.isi).matchAll(/data-foto="([^"]+)"/g)].map((m) => m[1]);
    [...fotoDipakai(bidangArtikel, d), ...diIsi].forEach((id) => catat(id, `Artikel: ${d.judul || 'Tanpa judul'}${r.dihapus ? ' (baru dihapus)' : ''}`));
  }
  return hasil;
}

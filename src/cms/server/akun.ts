// Akun, sesi, dan pembatasan percobaan masuk.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { db, idBaru, kini } from './db.ts';

export interface Pengguna {
  id: string;
  nama: string;
  surel: string;
  peran: 'pemilik' | 'staf';
}
const NAMA_KUE = 'spt_sesi';
const UMUR_SESI = 7 * 24 * 60 * 60 * 1000;

/** Komputer sendiri, bukan internet */
export const lokal = (ctx: { url: URL }) => ['localhost', '127.0.0.1'].includes(ctx.url.hostname);

const sidik = (token: string) => createHash('sha256').update(token).digest('hex');

/** Garam dan kunci dari browser (lihat ../sandi.ts). Yang disimpan: garam dan sidik kuncinya. */
export interface Sandi {
  garam: string;
  kunci: string;
}
export const bacaSandi = (d: { garam?: unknown; kunci?: unknown }): Sandi | undefined =>
  /^[0-9a-f]{32}$/.test(String(d.garam)) && /^[0-9a-f]{64}$/.test(String(d.kunci)) ? { garam: String(d.garam), kunci: String(d.kunci) } : undefined;
export const simpananSandi = (s: Sandi) => `${s.garam}:${sidik(s.kunci)}`;
const cocokSandi = (kunci: string, simpanan: string) => timingSafeEqual(Buffer.from(sidik(kunci), 'hex'), Buffer.from(simpanan.split(':')[1], 'hex'));

/** Email yang tidak terdaftar juga mendapat garam (selalu sama), supaya tidak ketahuan email mana yang ada */
export async function garamUntuk(surel: string): Promise<string> {
  const [, rahasia, orang] = await db.batch([
    { sql: `INSERT OR IGNORE INTO meta (kunci, nilai) VALUES ('rahasia', ?)`, args: [randomBytes(32).toString('hex')] },
    `SELECT nilai FROM meta WHERE kunci = 'rahasia'`,
    { sql: `SELECT sandi FROM pengguna WHERE surel = ?`, args: [surel] },
  ]);
  return orang.rows[0] ? String(orang.rows[0].sandi).split(':')[0] : sidik(`${rahasia.rows[0].nilai}:${surel}`).slice(0, 32);
}

export async function buatSesi(id: string, kue: AstroCookies, aman: boolean) {
  const token = randomBytes(32).toString('base64url');
  const habis = new Date(Date.now() + UMUR_SESI);
  await db.batch(
    [
      { sql: `DELETE FROM sesi WHERE kedaluwarsa < ?`, args: [kini()] },
      { sql: `INSERT INTO sesi (sidik, pengguna_id, kedaluwarsa) VALUES (?,?,?)`, args: [sidik(token), id, habis.toISOString()] },
      { sql: `UPDATE pengguna SET terakhir_masuk = ? WHERE id = ?`, args: [kini(), id] },
    ]);
  kue.set(NAMA_KUE, token, { httpOnly: true, sameSite: 'lax', secure: aman, path: '/', expires: habis });
}

export async function siapa(kue: AstroCookies): Promise<Pengguna | null> {
  const token = kue.get(NAMA_KUE)?.value;
  if (!token) return null;
  const { rows } = await db.execute({
    sql: `SELECT p.id, p.nama, p.surel, p.peran FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.sidik = ? AND s.kedaluwarsa > ? AND p.aktif = 1`,
    args: [sidik(token), kini()],
  });
  const r = rows[0];
  return r ? { id: String(r.id), nama: String(r.nama), surel: String(r.surel), peran: r.peran as Pengguna['peran'] } : null;
}

export async function keluar(kue: AstroCookies) {
  const token = kue.get(NAMA_KUE)?.value;
  if (token) await db.execute({ sql: `DELETE FROM sesi WHERE sidik = ?`, args: [sidik(token)] });
  kue.delete(NAMA_KUE, { path: '/' });
}

export const akhiriSesi = async (id: string, kecuali?: AstroCookies) => {
  const token = kecuali?.get(NAMA_KUE)?.value;
  await db.execute({ sql: `DELETE FROM sesi WHERE pengguna_id = ? AND sidik <> ?`, args: [id, token ? sidik(token) : ''] });
};

const MENIT = 15;
/** Mengembalikan pengguna, atau alasan gagal yang aman ditampilkan */
export async function masuk(surel: string, kunciSandi: string, ip: string): Promise<{ id: string } | { pesan: string; status: number }> {
  const k = db;
  const sejak = new Date(Date.now() - MENIT * 60_000).toISOString();
  const kunci = [`surel:${surel}`, `ip:${ip}`];
  const [, a, b] = await k.batch(
    [
      { sql: `DELETE FROM percobaan WHERE waktu < ?`, args: [sejak] },
      ...kunci.map((x) => ({ sql: `SELECT COUNT(*) AS n FROM percobaan WHERE kunci = ?`, args: [x] })),
    ]);
  if (Number(a.rows[0].n) >= 5 || Number(b.rows[0].n) >= 20) return { pesan: `Terlalu banyak percobaan masuk. Tunggu ${MENIT} menit, lalu coba lagi.`, status: 429 };
  const { rows } = await k.execute({ sql: `SELECT id, sandi, aktif FROM pengguna WHERE surel = ?`, args: [surel] });
  const benar = cocokSandi(kunciSandi, rows[0] ? String(rows[0].sandi) : `:${'0'.repeat(64)}`);
  if (!rows[0] || !benar || rows[0].aktif !== 1) {
    await k.batch(kunci.map((x) => ({ sql: `INSERT INTO percobaan (kunci, waktu) VALUES (?,?)`, args: [x, kini()] })));
    return { pesan: 'Email atau kata sandi salah. Periksa lagi, termasuk huruf besar dan kecilnya.', status: 401 };
  }
  await k.execute({ sql: `DELETE FROM percobaan WHERE kunci = ?`, args: [kunci[0]] });
  return { id: String(rows[0].id) };
}

export const adaPengguna = async () => Number((await db.execute(`SELECT COUNT(*) AS n FROM pengguna`)).rows[0].n) > 0;

/** `jikaKosong`: hanya berhasil bila belum ada akun sama sekali, juga saat dua orang mendaftar bersamaan */
export async function buatPengguna(p: { nama: string; surel: string; sandi: Sandi; peran: Pengguna['peran'] }, jikaKosong = false): Promise<string | null> {
  const id = idBaru();
  const { rowsAffected } = await db.execute({
    sql: `INSERT INTO pengguna (id, nama, surel, sandi, peran, dibuat) SELECT ?,?,?,?,?,? ${jikaKosong ? 'WHERE NOT EXISTS (SELECT 1 FROM pengguna)' : ''}`,
    args: [id, p.nama, p.surel, simpananSandi(p.sandi), p.peran, kini()],
  });
  return rowsAffected ? id : null;
}

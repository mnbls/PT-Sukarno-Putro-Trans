// Semua perubahan dari dashboard lewat sini. Middleware sudah memastikan pengguna masuk dan
// permintaan berasal dari situs sendiri; berkas ini memeriksa isian dan hak akses.
import type { APIContext, APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { bidangArtikel, bidangTruk, cariBagian } from '../../../cms/skema';
import { isiBawaan, type KunciIsi } from '../../../cms/bawaan/isi';
import { buatSlug, fotoDipakai, periksa, type Data, type Galat } from '../../../cms/periksa';
import { db, idBaru, kini, type Perintah } from '../../../cms/server/db';
import { akhiriSesi, bacaSandi, buatPengguna, buatSesi, garamUntuk, keluar, lokal, masuk, simpananSandi, type Pengguna } from '../../../cms/server/akun';
import { berkasFoto, buangBerkas, FotoDitolak, MAKS_UNGGAH, pemakaianFoto, simpanFoto } from '../../../cms/server/foto';
import { adaIsi, bersihkanIsi } from '../../../cms/server/bersihkan';
import { segarkan } from '../../../cms/server/halaman';

class Tolak extends Error {
  constructor(pesan: string, public status = 400, public galat?: Galat) {
    super(pesan);
  }
}
const json = (isi: object, status = 200) => new Response(JSON.stringify(isi), { status, headers: { 'content-type': 'application/json' } });
const saya = (ctx: APIContext) => ctx.locals.pengguna as Pengguna;
const badan = async (ctx: APIContext): Promise<Data> => {
  const v = await ctx.request.json().catch(() => null);
  if (!v || typeof v !== 'object') throw new Tolak('Isian tidak terbaca. Muat ulang halaman, lalu coba lagi.');
  return v as Data;
};
const satu = async (sql: string, args: (string | number)[]) => (await db.execute({ sql, args })).rows[0];
const salahIsi = (galat: Galat) => new Tolak(Object.keys(galat).length === 1 ? 'Ada 1 isian yang perlu diperbaiki.' : `Ada ${Object.keys(galat).length} isian yang perlu diperbaiki.`, 422, galat);

const catat = (jenis: string, objek: string, judul: string, aksi: string, oleh: string, sebelum: unknown = null): Perintah[] => [
  { sql: `INSERT INTO riwayat (jenis, objek, judul, aksi, sebelum, waktu, oleh) VALUES (?,?,?,?,?,?,?)`, args: [jenis, objek, judul, aksi, sebelum ? JSON.stringify(sebelum) : null, kini(), oleh] },
  // Simpan 20 versi terakhir per bagian
  { sql: `DELETE FROM riwayat WHERE jenis = ? AND objek = ? AND id NOT IN (SELECT id FROM riwayat WHERE jenis = ? AND objek = ? ORDER BY id DESC LIMIT 20)`, args: [jenis, objek, jenis, objek] },
];

/** Dua orang mengubah bagian yang sama: yang belakangan diberi tahu, bukan menimpa diam-diam */
function periksaBentrok(versi: unknown, baris?: { diubah: unknown; oleh: unknown }) {
  if (baris && versi !== undefined && String(baris.diubah) !== versi)
    throw new Tolak(`Bagian ini baru saja diubah${baris.oleh ? ` oleh ${baris.oleh}` : ''} di tempat lain. Salin tulisan Anda dulu, lalu muat ulang halaman.`, 409);
}
async function pastikanFoto(ids: string[]) {
  if (!ids.length) return;
  const { rows } = await db.execute({ sql: `SELECT COUNT(*) AS n FROM foto WHERE id IN (${ids.map(() => '?').join()})`, args: ids });
  if (Number(rows[0].n) !== new Set(ids).size) throw new Tolak('Salah satu foto sudah dihapus dari Media Foto. Pilih foto lain.');
}
const aman = (ctx: APIContext) => ctx.url.protocol === 'https:';
async function tayang(pesan: string, lain: object = {}) {
  await segarkan();
  return json({ pesan, ...lain });
}

async function siapkanArtikel(mentah: Data, status: 'draf' | 'terbit', id: string) {
  const kategoriTersimpan = await satu(`SELECT data FROM isi WHERE kunci = 'artikel.kategori'`, []);
  const kategori = (kategoriTersimpan ? JSON.parse(String(kategoriTersimpan.data)) : isiBawaan['artikel.kategori']).daftar as { id: string; nama: string }[];
  // Draf boleh belum lengkap; hanya judul yang wajib supaya mudah dicari lagi
  const bidang = bidangArtikel.map((b) => ({
    ...b,
    wajib: status === 'terbit' ? b.wajib : b.nama === 'judul',
    ...(b.nama === 'kategori' ? { pilihan: kategori.map((k) => ({ nilai: k.id, label: k.nama })) } : {}),
  }));
  const { bersih, galat } = periksa(bidang, mentah);
  bersih.isi = bersihkanIsi(String(mentah.isi ?? '').slice(0, 300_000));
  if (status === 'terbit' && !adaIsi(String(bersih.isi))) galat.isi = 'Isi artikel masih kosong.';
  bersih.tanggal ||= kini().slice(0, 10);
  if (!galat.slug) {
    const dasar = String(bersih.slug) || buatSlug(String(bersih.judul)) || 'artikel';
    let slug = dasar;
    for (let n = 2; ['pratinjau'].includes(slug) || (await satu(`SELECT id FROM artikel WHERE slug = ? AND id <> ? AND dihapus IS NULL`, [slug, id])); n++) {
      if (bersih.slug) {
        galat.slug = 'Alamat ini sudah dipakai artikel lain. Tambahkan satu kata pembeda.';
        break;
      }
      slug = `${dasar}-${n}`;
    }
    bersih.slug = slug;
  }
  if (Object.keys(galat).length) throw salahIsi(galat);
  await pastikanFoto([...fotoDipakai(bidangArtikel, bersih), ...[...String(bersih.isi).matchAll(/data-foto="([^"]+)"/g)].map((m) => m[1])]);
  return bersih;
}

type Penangan = (ctx: APIContext, id: string, id2: string) => Promise<Response>;
const rute: Record<string, Penangan> = {
  // ---------- masuk & akun ----------
  'POST garam': async (ctx) => json({ garam: await garamUntuk(String((await badan(ctx)).surel ?? '').trim().toLowerCase().slice(0, 120)) }),
  'POST masuk': async (ctx) => {
    const d = await badan(ctx);
    const surel = String(d.surel ?? '').trim().toLowerCase();
    if (!surel || !d.kunci) throw new Tolak('Isi email dan kata sandi.');
    let ip = 'tidak-diketahui';
    try {
      ip = ctx.clientAddress;
    } catch {
      /* tidak tersedia di semua server */
    }
    const h = await masuk(surel, String(d.kunci), ip);
    if ('pesan' in h) throw new Tolak(h.pesan, h.status);
    await buatSesi(h.id, ctx.cookies, aman(ctx));
    return json({ pesan: 'Berhasil masuk.' });
  },
  'POST keluar': async (ctx) => {
    await keluar(ctx.cookies);
    return json({ pesan: 'Anda sudah keluar.' });
  },
  'POST mulai': async (ctx) => {
    const d = await badan(ctx);
    // Di internet, akun pertama hanya bisa dibuat oleh orang yang memegang kode aktivasi
    const kode = env.CMS_KODE_AKTIVASI;
    if ((kode || !lokal(ctx)) && (!kode || String(d.kode ?? '').trim() !== kode)) throw new Tolak('Kode aktivasi salah.', 403, { kode: 'Kode aktivasi salah. Mintalah ke orang yang menyiapkan website.' });
    const { sandi, ...p } = periksaPengguna(d, true);
    const id = await buatPengguna({ ...p, sandi: sandi!, peran: 'pemilik' }, true);
    if (!id) throw new Tolak('Akun pertama sudah pernah dibuat. Silakan masuk.', 409);
    await buatSesi(id, ctx.cookies, aman(ctx));
    return json({ pesan: 'Akun berhasil dibuat.' });
  },
  'POST sandi': async (ctx) => {
    const d = await badan(ctx);
    const h = await masuk(saya(ctx).surel, String(d.lama ?? ''), `sandi-${saya(ctx).id}`);
    if ('pesan' in h) throw new Tolak(h.status === 429 ? h.pesan : 'Kata sandi lama salah.', h.status === 429 ? 429 : 422, { lama: 'Kata sandi lama salah.' });
    const baru = bacaSandi(d);
    if (!baru) throw salahIsi({ baru: 'Kata sandi baru belum diisi.' });
    await db.execute({ sql: `UPDATE pengguna SET sandi = ? WHERE id = ?`, args: [simpananSandi(baru), saya(ctx).id] });
    await akhiriSesi(saya(ctx).id, ctx.cookies);
    return json({ pesan: 'Kata sandi berhasil diganti.' });
  },
  'POST pengguna': async (ctx) => {
    hanyaPemilik(ctx);
    const d = await badan(ctx);
    const { sandi, ...p } = periksaPengguna(d, true);
    if (await satu(`SELECT id FROM pengguna WHERE surel = ?`, [p.surel])) throw salahIsi({ surel: 'Email ini sudah dipakai pengguna lain.' });
    await buatPengguna({ ...p, sandi: sandi!, peran: d.peran === 'pemilik' ? 'pemilik' : 'staf' });
    return json({ pesan: `${p.nama} sekarang bisa masuk. Berikan email dan kata sandinya secara langsung.` });
  },
  'PUT pengguna/:id': async (ctx, id) => {
    hanyaPemilik(ctx);
    const d = await badan(ctx);
    const lama = await satu(`SELECT id, nama, surel FROM pengguna WHERE id = ?`, [id]);
    if (!lama) throw new Tolak('Pengguna tidak ditemukan.', 404);
    const { sandi, ...p } = periksaPengguna(d, Boolean(d.kunci));
    if (await satu(`SELECT id FROM pengguna WHERE surel = ? AND id <> ?`, [p.surel, id])) throw salahIsi({ surel: 'Email ini sudah dipakai pengguna lain.' });
    const aktif = d.aktif !== false;
    const peran = d.peran === 'pemilik' ? 'pemilik' : 'staf';
    if (id === saya(ctx).id && (!aktif || peran !== 'pemilik')) throw new Tolak('Anda tidak bisa mencabut akses akun sendiri. Minta pemilik lain melakukannya.');
    await db.execute({ sql: `UPDATE pengguna SET nama = ?, surel = ?, peran = ?, aktif = ? WHERE id = ?`, args: [p.nama, p.surel, peran, aktif ? 1 : 0, id] });
    if (sandi) await db.execute({ sql: `UPDATE pengguna SET sandi = ? WHERE id = ?`, args: [simpananSandi(sandi), id] });
    if (sandi || !aktif) await akhiriSesi(id, id === saya(ctx).id ? ctx.cookies : undefined);
    return json({ pesan: 'Data pengguna berhasil disimpan.' });
  },

  // ---------- isi halaman ----------
  'PUT isi/:id': async (ctx, kunci) => {
    const bagian = cariBagian(kunci);
    if (!bagian) throw new Tolak('Bagian ini tidak ditemukan.', 404);
    const d = await badan(ctx);
    const { bersih, galat } = periksa(bagian.bidang, d.data as Data);
    if (Object.keys(galat).length) throw salahIsi(galat);
    await pastikanFoto(fotoDipakai(bagian.bidang, bersih));
    const lama = await satu(`SELECT data, diubah, oleh FROM isi WHERE kunci = ?`, [kunci]);
    periksaBentrok(d.versi, lama as never);
    if (kunci === 'artikel.kategori') await periksaKategori(bersih);
    const waktu = kini();
    await db.batch(
      [
        { sql: `INSERT INTO isi (kunci, data, diubah, oleh) VALUES (?,?,?,?) ON CONFLICT (kunci) DO UPDATE SET data = excluded.data, diubah = excluded.diubah, oleh = excluded.oleh`, args: [kunci, JSON.stringify(bersih), waktu, saya(ctx).nama] },
        ...catat('isi', kunci, `${bagian.menu.nama}: ${bagian.judul}`, 'mengubah', saya(ctx).nama, lama ? JSON.parse(String(lama.data)) : isiBawaan[kunci as KunciIsi]),
      ]);
    return tayang('Perubahan berhasil disimpan dan sudah tampil di website.', { versi: waktu, data: bersih });
  },
  'GET riwayat/:id/:id': async (_, jenis, objek) => {
    const { rows } = await db.execute({ sql: `SELECT id, aksi, sebelum, waktu, oleh FROM riwayat WHERE jenis = ? AND objek = ? AND sebelum IS NOT NULL ORDER BY id DESC LIMIT 20`, args: [jenis, objek] });
    return json({ daftar: rows.map((r) => ({ ...r, sebelum: JSON.parse(String(r.sebelum)) })) });
  },

  // ---------- armada ----------
  'POST armada': async (ctx) => simpanTruk(ctx, null),
  'PUT armada/:id': async (ctx, id) => simpanTruk(ctx, id),
  'POST armada/urutan': async (ctx) => {
    const { ids } = await badan(ctx);
    if (!Array.isArray(ids)) throw new Tolak('Urutan tidak terbaca.');
    await db.batch([...ids.map((id, i) => ({ sql: `UPDATE armada SET urutan = ? WHERE id = ?`, args: [i + 1, String(id)] })), ...catat('armada', 'urutan', 'Urutan armada', 'mengubah', saya(ctx).nama)]);
    return tayang('Urutan armada berhasil disimpan.');
  },
  'POST armada/:id/tampil': async (ctx, id) => {
    const { tampil } = await badan(ctx);
    if (!tampil) await sisakanTruk(id);
    const t = await satu(`SELECT data FROM armada WHERE id = ? AND dihapus IS NULL`, [id]);
    if (!t) throw new Tolak('Armada tidak ditemukan.', 404);
    const nama = JSON.parse(String(t.data)).nama;
    await db.batch([{ sql: `UPDATE armada SET tampil = ?, diubah = ?, oleh = ? WHERE id = ?`, args: [tampil ? 1 : 0, kini(), saya(ctx).nama, id] }, ...catat('armada', id, nama, tampil ? 'menampilkan' : 'menyembunyikan', saya(ctx).nama)]);
    return tayang(tampil ? `${nama} sekarang tampil di website.` : `${nama} disembunyikan dari website. Datanya tetap tersimpan.`);
  },
  'DELETE armada/:id': async (ctx, id) => {
    await sisakanTruk(id);
    return buang(ctx, 'armada', id);
  },
  'POST armada/:id/pulihkan': (ctx, id) => pulihkan(ctx, 'armada', id),

  // ---------- artikel ----------
  'POST artikel': (ctx) => simpanArtikel(ctx, null),
  'PUT artikel/:id': (ctx, id) => simpanArtikel(ctx, id),
  'POST artikel/:id/unggulan': async (_, id) => {
    const a = await satu(`SELECT data, status FROM artikel WHERE id = ? AND dihapus IS NULL`, [id]);
    if (!a) throw new Tolak('Artikel tidak ditemukan.', 404);
    if (a.status !== 'terbit') throw new Tolak('Terbitkan artikel ini dulu, baru bisa dijadikan artikel utama.');
    await db.batch([`UPDATE artikel SET unggulan = 0`, { sql: `UPDATE artikel SET unggulan = 1 WHERE id = ?`, args: [id] }]);
    return tayang('Artikel ini sekarang tampil paling besar di halaman Artikel.');
  },
  'DELETE artikel/:id': (ctx, id) => buang(ctx, 'artikel', id),
  'POST artikel/:id/pulihkan': (ctx, id) => pulihkan(ctx, 'artikel', id),

  // ---------- foto ----------
  'GET foto': async () => {
    const [{ rows }, dipakai] = await Promise.all([db.execute(`SELECT id, nama, alt, w, h, ukuran, kredit_teks AS kreditTeks, kredit_url AS kreditUrl, besar, dibuat FROM foto ORDER BY dibuat DESC, rowid`), pemakaianFoto()]);
    return json({ daftar: rows.map((r) => ({ ...r, ukuran: JSON.parse(String(r.ukuran)), dipakai: dipakai[String(r.id)] ?? [] })) });
  },
  'POST foto': async (ctx) => {
    const { form, nama } = await bacaUnggahan(ctx);
    const id = await simpanFoto(form, nama, saya(ctx).nama);
    return json({ pesan: 'Foto berhasil diunggah.', id });
  },
  'POST foto/:id/ganti': async (ctx, id) => {
    if (!(await satu(`SELECT id FROM foto WHERE id = ?`, [id]))) throw new Tolak('Foto tidak ditemukan.', 404);
    const { form, nama } = await bacaUnggahan(ctx);
    await simpanFoto(form, nama, saya(ctx).nama, id);
    return tayang('Foto berhasil diganti di semua tempat yang memakainya.');
  },
  'PUT foto/:id': async (ctx, id) => {
    const d = await badan(ctx);
    const { bersih, galat } = periksa(
      [
        { nama: 'nama', label: 'Nama foto', jenis: 'teks', wajib: true, maks: 90 },
        { nama: 'alt', label: 'Keterangan isi foto', jenis: 'teks', maks: 160 },
        { nama: 'kreditTeks', label: 'Pemilik foto', jenis: 'teks', maks: 120 },
        { nama: 'kreditUrl', label: 'Link pemilik foto', jenis: 'tautan' },
      ],
      d,
    );
    if (Object.keys(galat).length) throw salahIsi(galat);
    await db.execute({ sql: `UPDATE foto SET nama = ?, alt = ?, kredit_teks = ?, kredit_url = ? WHERE id = ?`, args: [bersih.nama, bersih.alt, bersih.kreditTeks || null, bersih.kreditUrl || null, id] as string[] });
    return tayang('Keterangan foto berhasil disimpan.');
  },
  'DELETE foto/:id': async (ctx, id) => {
    const f = await satu(`SELECT nama FROM foto WHERE id = ?`, [id]);
    if (!f) throw new Tolak('Foto ini sudah dihapus.', 404);
    const dipakai = (await pemakaianFoto())[id];
    if (dipakai?.length) throw new Tolak(`Foto ini masih dipakai di ${dipakai.join(', ')}. Ganti dulu fotonya di sana, baru bisa dihapus.`, 409);
    const berkas = await berkasFoto(id);
    await db.batch([{ sql: `DELETE FROM foto WHERE id = ?`, args: [id] }, ...catat('foto', id, String(f.nama), 'menghapus foto', saya(ctx).nama)]);
    await buangBerkas(berkas);
    return json({ pesan: 'Foto berhasil dihapus.' });
  },
};

function hanyaPemilik(ctx: APIContext) {
  if (saya(ctx).peran !== 'pemilik') throw new Tolak('Menu Pengguna hanya bisa dibuka oleh pemilik.', 403);
}
function periksaPengguna(d: Data, perluSandi: boolean) {
  const { bersih, galat } = periksa(
    [
      { nama: 'nama', label: 'Nama', jenis: 'teks', wajib: true, maks: 60 },
      { nama: 'surel', label: 'Email', jenis: 'surel', wajib: true, maks: 120 },
    ],
    d,
  );
  const sandi = perluSandi ? bacaSandi(d) : undefined;
  if (perluSandi && !sandi) galat.sandi = 'Kata sandi belum diisi.';
  if (Object.keys(galat).length) throw salahIsi(galat);
  return { nama: String(bersih.nama), surel: String(bersih.surel).toLowerCase(), sandi };
}
async function periksaKategori(bersih: Data) {
  const daftar = bersih.daftar as { id?: string; nama: string }[];
  const dipakai = new Set(daftar.flatMap((k) => k.id ?? []));
  for (const k of daftar) {
    if (k.id) continue;
    const dasar = buatSlug(k.nama) || 'kategori';
    k.id = dasar;
    for (let n = 2; dipakai.has(k.id); n++) k.id = `${dasar}-${n}`;
    dipakai.add(k.id);
  }
  const { rows } = await db.execute(`SELECT data FROM artikel WHERE dihapus IS NULL`);
  const hilang = rows.map((r) => JSON.parse(String(r.data))).filter((a) => a.kategori && !dipakai.has(a.kategori));
  if (hilang.length) throw new Tolak(`Kategori yang dihapus masih dipakai ${hilang.length} artikel, misalnya “${hilang[0].judul}”. Pindahkan artikelnya ke kategori lain dulu.`, 409);
}
async function sisakanTruk(id: string) {
  const { rows } = await db.execute({ sql: `SELECT COUNT(*) AS n FROM armada WHERE dihapus IS NULL AND tampil = 1 AND id <> ?`, args: [id] });
  if (!Number(rows[0].n)) throw new Tolak('Harus ada paling sedikit satu armada yang tampil di website. Tambahkan atau tampilkan armada lain dulu.', 409);
}
async function simpanTruk(ctx: APIContext, id: string | null) {
  const d = await badan(ctx);
  const { bersih, galat } = periksa(bidangTruk, d.data as Data);
  if (Object.keys(galat).length) throw salahIsi(galat);
  await pastikanFoto([...new Set(fotoDipakai(bidangTruk, bersih))]);
  const tampil = d.tampil !== false;
  const waktu = kini();
  const nama = String(bersih.nama);
  if (!id) {
    let baru = buatSlug(nama) || idBaru();
    if (await satu(`SELECT id FROM armada WHERE id = ?`, [baru])) baru = `${baru}-${idBaru().slice(0, 4)}`;
    await db.batch(
      [
        { sql: `INSERT INTO armada (id, urutan, tampil, data, diubah, oleh) SELECT ?, COALESCE(MAX(urutan), 0) + 1, ?, ?, ?, ? FROM armada`, args: [baru, tampil ? 1 : 0, JSON.stringify(bersih), waktu, saya(ctx).nama] },
        ...catat('armada', baru, nama, 'menambah', saya(ctx).nama),
      ]);
    return tayang(tampil ? `${nama} berhasil ditambahkan dan sudah tampil di website.` : `${nama} berhasil ditambahkan, tetapi belum ditampilkan di website.`, { id: baru, versi: waktu, data: bersih });
  }
  const lama = await satu(`SELECT data, diubah, oleh FROM armada WHERE id = ? AND dihapus IS NULL`, [id]);
  if (!lama) throw new Tolak('Armada ini sudah dihapus.', 404);
  periksaBentrok(d.versi, lama as never);
  if (!tampil) await sisakanTruk(id);
  await db.batch(
    [
      { sql: `UPDATE armada SET data = ?, tampil = ?, diubah = ?, oleh = ? WHERE id = ?`, args: [JSON.stringify(bersih), tampil ? 1 : 0, waktu, saya(ctx).nama, id] },
      ...catat('armada', id, nama, 'mengubah', saya(ctx).nama, JSON.parse(String(lama.data))),
    ]);
  return tayang(tampil ? 'Perubahan berhasil disimpan dan sudah tampil di website.' : 'Perubahan berhasil disimpan. Armada ini tidak ditampilkan di website.', { versi: waktu, data: bersih });
}
async function simpanArtikel(ctx: APIContext, id: string | null) {
  const d = await badan(ctx);
  const status = d.status === 'terbit' ? 'terbit' : 'draf';
  const lama = id ? await satu(`SELECT slug, status, data, diubah, oleh FROM artikel WHERE id = ? AND dihapus IS NULL`, [id]) : undefined;
  if (id && !lama) throw new Tolak('Artikel ini sudah dihapus.', 404);
  if (lama) periksaBentrok(d.versi, lama as never);
  const artikelId = id ?? idBaru();
  const bersih = await siapkanArtikel((d.data ?? {}) as Data, status, artikelId);
  const waktu = kini();
  const [slug, tanggal, data] = [String(bersih.slug), String(bersih.tanggal), JSON.stringify(bersih)];
  const aksi = status === 'terbit' && lama?.status !== 'terbit' ? 'menerbitkan' : status === 'draf' && lama?.status === 'terbit' ? 'menarik ke draf' : lama ? 'mengubah' : 'membuat draf';
  await db.batch(
    [
      lama
        ? { sql: `UPDATE artikel SET slug = ?, status = ?, unggulan = CASE WHEN ? = 'draf' THEN 0 ELSE unggulan END, tanggal = ?, data = ?, diubah = ?, oleh = ? WHERE id = ?`, args: [slug, status, status, tanggal, data, waktu, saya(ctx).nama, artikelId] }
        : { sql: `INSERT INTO artikel (id, slug, status, tanggal, data, dibuat, diubah, oleh) VALUES (?,?,?,?,?,?,?,?)`, args: [artikelId, slug, status, tanggal, data, waktu, waktu, saya(ctx).nama] },
      ...catat('artikel', artikelId, String(bersih.judul), aksi, saya(ctx).nama, lama ? JSON.parse(String(lama.data)) : null),
    ]);
  const hasil = { id: artikelId, versi: waktu, data: bersih, status };
  const pesan = { menerbitkan: 'Artikel berhasil diterbitkan dan sudah tampil di website.', 'menarik ke draf': 'Artikel kembali menjadi draf dan tidak lagi tampil di website.', 'membuat draf': 'Artikel berhasil disimpan sebagai draf.', mengubah: status === 'terbit' ? 'Perubahan berhasil disimpan dan sudah tampil di website.' : 'Draf berhasil disimpan.' }[aksi];
  if (status === 'draf' && lama?.status !== 'terbit') return json({ pesan, ...hasil });
  return tayang(pesan, hasil);
}
async function buang(ctx: APIContext, tabel: 'armada' | 'artikel', id: string) {
  const b = await satu(`SELECT data FROM ${tabel} WHERE id = ? AND dihapus IS NULL`, [id]);
  if (!b) throw new Tolak('Data ini sudah dihapus.', 404);
  const d = JSON.parse(String(b.data));
  const nama = String(d.nama ?? d.judul);
  const lewat = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  await db.batch(
    [
      { sql: `UPDATE ${tabel} SET dihapus = ?${tabel === 'artikel' ? ', unggulan = 0' : ''} WHERE id = ?`, args: [kini(), id] },
      { sql: `DELETE FROM ${tabel} WHERE dihapus < ?`, args: [lewat] },
      ...catat(tabel, id, nama, 'menghapus', saya(ctx).nama),
    ]);
  return tayang(`${nama} berhasil dihapus. Masih bisa dikembalikan selama 30 hari.`);
}
async function pulihkan(ctx: APIContext, tabel: 'armada' | 'artikel', id: string) {
  const b = await satu(`SELECT data FROM ${tabel} WHERE id = ? AND dihapus IS NOT NULL`, [id]);
  if (!b) throw new Tolak('Data ini sudah tidak bisa dikembalikan.', 404);
  const d = JSON.parse(String(b.data));
  const nama = String(d.nama ?? d.judul);
  const ubah: Perintah[] = [];
  if (tabel === 'artikel') {
    let slug = d.slug;
    if (await satu(`SELECT id FROM artikel WHERE slug = ? AND dihapus IS NULL`, [slug])) slug = `${slug}-${idBaru().slice(0, 4)}`;
    ubah.push({ sql: `UPDATE artikel SET dihapus = NULL, status = 'draf', slug = ?, data = ?, diubah = ? WHERE id = ?`, args: [slug, JSON.stringify({ ...d, slug }), kini(), id] });
  } else ubah.push({ sql: `UPDATE armada SET dihapus = NULL, tampil = 0, diubah = ? WHERE id = ?`, args: [kini(), id] });
  await db.batch([...ubah, ...catat(tabel, id, nama, 'mengembalikan', saya(ctx).nama)]);
  return json({ pesan: tabel === 'artikel' ? `${nama} dikembalikan sebagai draf.` : `${nama} dikembalikan, tetapi belum ditampilkan di website.` });
}
async function bacaUnggahan(ctx: APIContext) {
  if (Number(ctx.request.headers.get('content-length')) > MAKS_UNGGAH) throw new Tolak('Ukuran foto terlalu besar. Gunakan foto yang lebih kecil.', 413);
  const form = await ctx.request.formData().catch(() => null);
  if (!form?.get('berkas')) throw new Tolak('Pilih foto yang akan diunggah.');
  const nama = String(form.get('nama') ?? '').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').replace(/[<>"]/g, '').trim().slice(0, 90) || 'Foto tanpa nama';
  return { form, nama };
}

export const ALL: APIRoute = async (ctx) => {
  const bagian = (ctx.params.aksi ?? '').split('/').filter(Boolean).map(decodeURIComponent);
  const pola = [bagian.join('/'), bagian.length > 1 && [bagian[0], ':id', ...bagian.slice(2)].join('/'), bagian.length === 3 && `${bagian[0]}/:id/:id`].filter(Boolean);
  const cocok = pola.map((p) => rute[`${ctx.request.method} ${p}`]).find(Boolean);
  if (!cocok) return json({ pesan: 'Permintaan tidak dikenal.' }, 404);
  try {
    return await cocok(ctx, bagian[1] ?? '', bagian[2] ?? '');
  } catch (e) {
    if (e instanceof Tolak) return json({ pesan: e.message, galat: e.galat }, e.status);
    if (e instanceof FotoDitolak) return json({ pesan: e.message }, 422);
    console.error('[cms]', e);
    return json({ pesan: 'Maaf, ada gangguan di sistem. Tulisan Anda belum hilang. Tunggu sebentar, lalu tekan simpan lagi.' }, 500);
  }
};

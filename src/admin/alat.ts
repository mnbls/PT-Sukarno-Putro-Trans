// Alat bersama dashboard: permintaan ke server, pemberitahuan, dialog, tanggal, dan penyiapan foto.
import { createContext, useContext } from 'react';
import type { FotoAdmin } from '../cms/server/admin';
import type { Galat } from '../cms/periksa';
import { jadiKunci, periksaSandi, sandiBaru } from '../cms/sandi';

export class GalatApi extends Error {
  constructor(pesan: string, public status: number, public galat?: Galat) {
    super(pesan);
  }
}

let mintaMasuk: (() => Promise<void>) | undefined;
/** Dipasang oleh kerangka: membuka dialog masuk di atas halaman supaya tulisan yang belum disimpan tidak hilang */
export const pasangMintaMasuk = (f: typeof mintaMasuk) => (mintaMasuk = f);

export async function api<T = Record<string, never>>(metode: string, jalur: string, isi?: object | FormData): Promise<T & { pesan: string }> {
  let r: Response;
  try {
    r = await fetch(`/api/cms/${jalur}/`, {
      method: metode,
      headers: isi && !(isi instanceof FormData) ? { 'content-type': 'application/json' } : undefined,
      body: isi instanceof FormData ? isi : isi && JSON.stringify(isi),
    });
  } catch {
    throw new GalatApi('Tidak tersambung ke internet. Periksa sambungan Anda, lalu coba lagi. Tulisan Anda belum hilang.', 0);
  }
  if (r.status === 401 && !['masuk', 'garam'].includes(jalur) && mintaMasuk) {
    await mintaMasuk();
    return api(metode, jalur, isi);
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new GalatApi(data.pesan ?? (r.status === 413 ? 'Ukuran foto terlalu besar. Gunakan foto yang lebih kecil.' : 'Maaf, ada gangguan di sistem. Coba lagi sebentar lagi.'), r.status, data.galat);
  return data;
}

export interface Tanya {
  judul: string;
  isi?: string;
  ya: string;
  tidak?: string;
  bahaya?: boolean;
  /** pilihan tengah, mis. "Buang perubahan" */
  lain?: string;
}
export interface Alat {
  kabari(teks: string, jenis?: 'baik' | 'buruk', aksi?: { label: string; jalankan(): void }): void;
  tanya(t: Tanya): Promise<'ya' | 'tidak' | 'lain'>;
  foto: FotoAdmin[];
  segarkanFoto(): Promise<FotoAdmin[]>;
  /** halaman formulir mendaftarkan diri di sini supaya perpindahan halaman bisa dicegah */
  jaga: { current: null | { simpan(): Promise<boolean>; buang(): void } };
}
export const KonteksAlat = createContext<Alat>(null!);
export const useAlat = () => useContext(KonteksAlat);

const ZONA = 'Asia/Jakarta';
const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** 22 Des 2026 · 14.05 (waktu Indonesia barat, sama di server dan browser) */
export function waktu(iso: string, denganJam = true): string {
  const b = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: ZONA, year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${b.day} ${bulan[Number(b.month) - 1]} ${b.year}${denganJam ? `, pukul ${b.hour}.${b.minute}` : ''}`;
}
export const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(new Date());
export const ukuranBerkas = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Pindah halaman sambil membawa pesan untuk ditampilkan di halaman tujuan */
export function pindah(ke: string, pesan?: string) {
  if (pesan) sessionStorage.setItem('cms:pesan', pesan);
  location.href = ke;
}

const LEBAR = [640, 1200, 2000];
interface FotoSiap {
  w: number;
  h: number;
  berkas: { nama: string; isi: Blob }[];
}
const kanvas = (w: number, h: number) => {
  const k = document.createElement('canvas');
  k.width = w;
  k.height = h;
  const c = k.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  return { k, c };
};
const jadi = (k: HTMLCanvasElement, tipe: string, mutu?: number) => new Promise<Blob>((ya, tidak) => k.toBlob((b) => (b ? ya(b) : tidak(new Error('kanvas'))), tipe, mutu));

/**
 * Semua ukuran foto dibuat di browser, jadi server tinggal menyimpan. Foto kamera HP tidak perlu
 * disiapkan dulu, dan keterangan lokasi di dalamnya ikut terbuang.
 */
export async function siapkanFoto(f: File): Promise<FotoSiap> {
  const heic = /\.(heic|heif)$/i.test(f.name) || /hei[cf]/.test(f.type);
  if (!heic && !/^image\/(jpeg|png|webp)$/.test(f.type)) throw new GalatApi(`“${f.name}” bukan foto yang didukung. Gunakan foto berformat JPG, PNG, atau WebP.`, 422);
  if (f.size > 40 * 1024 * 1024) throw new GalatApi(`Ukuran foto terlalu besar (${ukuranBerkas(f.size)}). Gunakan foto yang lebih kecil dari 40 MB.`, 413);
  let g: ImageBitmap;
  try {
    g = await createImageBitmap(f, { imageOrientation: 'from-image' });
  } catch {
    // iPhone bisa membuka HEIC sendiri; komputer biasanya tidak
    throw new GalatApi(heic ? `“${f.name}” berformat HEIC dari iPhone dan tidak bisa dibuka di sini. Kirim fotonya ke diri sendiri lewat WhatsApp, lalu unggah hasilnya.` : `“${f.name}” rusak atau tidak bisa dibaca. Coba foto lain.`, 422);
  }
  if (g.width < 32 || g.height < 32) throw new GalatApi('Foto ini terlalu kecil. Gunakan foto yang lebih besar.', 422);
  const w = Math.min(g.width, LEBAR[2]);
  const gambar = (lebar: number) => {
    const { k, c } = kanvas(lebar, Math.max(1, Math.round((g.height * lebar) / g.width)));
    c.drawImage(g, 0, 0, k.width, k.height);
    return k;
  };
  const berkas: FotoSiap['berkas'] = [];
  const kecil = gambar(Math.min(w, 640));
  // Logo butuh latar tembus pandang; Safari tidak bisa membuat WebP, jadi ada penggantinya
  const tembus = f.type !== 'image/jpeg' && !heic && kecil.getContext('2d')!.getImageData(0, 0, kecil.width, kecil.height).data.some((v, i) => i % 4 === 3 && v < 250);
  for (const l of [...LEBAR.filter((x) => x < w), w]) {
    const k = gambar(l);
    let b = await jadi(k, 'image/webp', 0.8);
    if (b.type !== 'image/webp' && !tembus) b = await jadi(k, 'image/jpeg', 0.82);
    berkas.push({ nama: `${l}.${{ 'image/webp': 'webp', 'image/jpeg': 'jpg' }[b.type] ?? 'png'}`, isi: b });
  }
  const letak = (lw: number, lh: number, muat: 'cover' | 'contain', latar?: string) => {
    const { k, c } = kanvas(lw, lh);
    if (latar) {
      c.fillStyle = latar;
      c.fillRect(0, 0, lw, lh);
    }
    const s = Math[muat === 'cover' ? 'max' : 'min'](lw / g.width, lh / g.height);
    c.drawImage(g, (lw - g.width * s) / 2, (lh - g.height * s) / 2, g.width * s, g.height * s);
    return k;
  };
  berkas.push({ nama: 'bagikan.jpg', isi: await jadi(letak(1200, 630, 'cover', '#fff'), 'image/jpeg', 0.82) }, { nama: 'ikon.png', isi: await jadi(letak(192, 192, 'contain'), 'image/png') });
  const h = Math.max(1, Math.round((g.height * w) / g.width));
  g.close();
  if (berkas.reduce((n, b) => n + b.isi.size, 0) > 12 * 1024 * 1024) throw new GalatApi(`“${f.name}” masih terlalu besar setelah dikecilkan. Simpan ulang sebagai JPG, lalu unggah lagi.`, 413);
  return { w, h, berkas };
}
export async function unggah(f: File, ganti?: string): Promise<{ id?: string; pesan: string }> {
  const siap = await siapkanFoto(f);
  const form = new FormData();
  form.set('nama', f.name);
  form.set('w', String(siap.w));
  form.set('h', String(siap.h));
  for (const b of siap.berkas) form.append('berkas', b.isi, b.nama);
  return api<{ id?: string }>('POST', ganti ? `foto/${ganti}/ganti` : 'foto', form);
}

/** Kunci dari kata sandi yang sudah ada, untuk masuk atau menggantinya */
export async function kunciLama(surel: string, sandi: string) {
  const { garam } = await api<{ garam: string }>('POST', 'garam', { surel });
  return jadiKunci(sandi, garam);
}
/** Kata sandi baru yang siap dikirim; melempar galat pada isian `nama` bila terlalu lemah */
export async function kunciBaru(sandi: string, nama = 'sandi') {
  const salah = periksaSandi(sandi);
  if (salah) throw new GalatApi('Ada 1 isian yang perlu diperbaiki.', 422, { [nama]: salah });
  return sandiBaru(sandi);
}

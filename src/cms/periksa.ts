// Pemeriksaan isian. Dipakai di dashboard (pesan langsung muncul) dan di server (yang menentukan).
// Pesan menyebut apa yang salah dan cara memperbaikinya, tanpa istilah teknis.
import type { Bidang } from './skema.ts';

export type Galat = Record<string, string>;
export type Data = Record<string, unknown>;

const kecil = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const rapi = (v: unknown, banyakBaris = false) => {
  const s = String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
  return banyakBaris ? s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
};

function periksaBidang(b: Bidang, nilai: unknown, jalur: string, galat: Galat): unknown {
  const wajibIsi = (pesan: string) => {
    if (b.wajib) galat[jalur] = pesan;
  };
  if (b.jenis === 'centang') return nilai === true;
  if (b.jenis === 'daftar') {
    const baris = Array.isArray(nilai) ? nilai.slice(0, 50) : [];
    const sebutan = b.sebutan ?? 'baris';
    if (b.tetap ? baris.length !== b.min : baris.length < (b.min ?? 0)) galat[jalur] = `Isi paling sedikit ${b.min} ${sebutan}.`;
    if (b.maks && baris.length > b.maks) galat[jalur] = `Paling banyak ${b.maks} ${sebutan}. Hapus ${baris.length - b.maks} yang tidak perlu.`;
    return baris.map((r, i) => {
      const asal = (r ?? {}) as Data;
      const hasil = periksaSemua(b.isi!, asal, galat, `${jalur}.${i}.`);
      if (typeof asal.id === 'string' && /^[a-z0-9-]{1,60}$/.test(asal.id)) hasil.id = asal.id;
      return hasil;
    });
  }
  let s = rapi(nilai, b.jenis === 'paragraf');
  if (!s) {
    if (b.jenis === 'foto') wajibIsi(`${b.label} belum dipilih. Tekan “Pilih foto”.`);
    else if (b.jenis === 'pilihan') wajibIsi(`Pilih ${kecil(b.label)}.`);
    else wajibIsi(`${b.label} belum diisi.`);
    return '';
  }
  if (b.maks && s.length > b.maks) galat[jalur] = `${b.label} terlalu panjang. Kurangi ${s.length - b.maks} huruf.`;
  if (b.pilihan && b.jenis === 'pilihan' && !b.pilihan.some((p) => p.nilai === s)) galat[jalur] = `Pilih ${kecil(b.label)}.`;
  if (b.pola && !b.pola.uji.test(s)) galat[jalur] = b.pola.pesan;
  if (b.jenis === 'telepon') {
    const angka = s.replace(/\D/g, '');
    if (!/^[\d\s+().-]+$/.test(s) || !/^(0|62)\d{8,13}$/.test(angka)) galat[jalur] = 'Nomor belum benar. Tulis lengkap dengan awalan 0, misalnya 0813-2882-2001.';
  }
  if (b.jenis === 'surel' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) galat[jalur] = 'Alamat email belum lengkap. Contoh: nama@perusahaan.com.';
  if (b.jenis === 'tanggal' && (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(+new Date(s)))) galat[jalur] = 'Tanggal belum benar. Pilih tanggal dari kalender.';
  if (b.jenis === 'tautan') {
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
    let url: URL | null = null;
    try {
      url = new URL(s);
    } catch {
      /* ditangani di bawah */
    }
    if (!url || !/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) galat[jalur] = 'Link belum benar. Salin alamat lengkapnya dari browser, diawali https://.';
    else if (b.nama === 'mapsUrl' && !/(^|\.)(google\.[a-z.]+|goo\.gl)$/.test(url.hostname)) galat[jalur] = 'Link ini bukan dari Google Maps. Buka lokasi kantor di Google Maps, lalu salin linknya.';
  }
  return s;
}

function periksaSemua(bidang: Bidang[], data: Data, galat: Galat, awalan = ''): Data {
  return Object.fromEntries(bidang.map((b) => [b.nama, periksaBidang(b, data[b.nama], awalan + b.nama, galat)]));
}

/** Membuang isian yang tidak dikenal, merapikan spasi, dan mengumpulkan semua kesalahan sekaligus */
export function periksa(bidang: Bidang[], data: Data): { bersih: Data; galat: Galat } {
  const galat: Galat = {};
  return { bersih: periksaSemua(bidang, data ?? {}, galat), galat };
}

export function buatSlug(judul: string): string {
  return judul
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 70)
    .replace(/^-+|-+$/g, '');
}

/** Semua id foto yang disebut di sebuah data, menurut bentuk formulirnya */
export function fotoDipakai(bidang: Bidang[], data: Data): string[] {
  return bidang.flatMap((b) => {
    const v = data[b.nama];
    if (b.jenis === 'foto') return v ? [String(v)] : [];
    if (b.jenis === 'daftar' && Array.isArray(v)) return v.flatMap((r) => fotoDipakai(b.isi!, r as Data));
    return [];
  });
}

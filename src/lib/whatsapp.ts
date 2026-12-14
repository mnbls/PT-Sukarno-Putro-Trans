// Semua tautan WhatsApp lewat sini supaya format nomor dan pesan seragam.

/** 0851-7418-4774 / +62 851 7418 4774 → 6285174184774 */
export function nomorWa(telepon: string): string {
  return telepon.replace(/\D/g, '').replace(/^0/, '62');
}

export function urlWa(telepon: string, pesan: string): string {
  return `https://wa.me/${nomorWa(telepon)}?text=${encodeURIComponent(pesan)}`;
}

export interface Permintaan {
  truk?: string;
  dari?: string;
  tujuan?: string;
  tanggal?: string;
  muatan?: string;
}

/** Pesan permintaan penawaran; baris kosong dilewati */
export function pesanPenawaran(p: Permintaan): string {
  const baris = [
    'Halo SPT, saya ingin minta penawaran sewa truk.',
    p.truk && `Jenis truk: ${p.truk}`,
    p.dari && `Muat dari: ${p.dari}`,
    p.tujuan && `Tujuan: ${p.tujuan}`,
    p.tanggal && `Tanggal muat: ${p.tanggal}`,
    p.muatan && `Muatan: ${p.muatan}`,
  ].filter(Boolean);
  return baris.join('\n');
}

// Menyusun artikel dari database menjadi bentuk yang dipakai halaman.
import type { DataArtikel } from '../bawaan/isi.ts';
import type { Foto } from './situs.ts';
import { idJudul, lepasTautanMati, menitBaca, normalkan, rapikanIsi } from '../../lib/artikel-util.ts';

export interface Artikel {
  id: string;
  judul: string;
  slug: string;
  url: string;
  kategori: string;
  namaKategori: string;
  ringkasan: string;
  penulis: string;
  tanggal: Date;
  diperbarui?: Date;
  gambar: Foto & { keterangan?: string };
  kataKunci: string[];
  /** HTML siap tampil, gambar sudah di tempatnya */
  isi: string;
  daftarIsi: { id: string; teks: string }[];
  menit: number;
  seo: { judul: string; deskripsi: string; ogGambar?: string };
  unggulan: boolean;
  /** teks yang dicari: judul, kata kunci, kategori, ringkasan */
  indeks: string;
}

const aman = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function figur(g: Foto, alt: string, keterangan: string): string {
  const teks = [keterangan, g.kredit && (g.kredit.url ? `<a href="${aman(g.kredit.url)}">${aman(g.kredit.teks)}</a>` : aman(g.kredit.teks))].filter(Boolean).join(' ');
  return `<figure><img src="${g.src}" srcset="${g.srcset}" sizes="(max-width: 760px) 100vw, 720px" alt="${alt}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async" />${teks ? `<figcaption>${teks}</figcaption>` : ''}</figure>`;
}

/** Penyunting menyimpan gambar sebagai <img data-foto="id" alt title>; di website menjadi <figure> */
const pasangGambar = (html: string, foto: (id: string) => Foto) =>
  html.replace(/(?:<p>)?<img\b([^>]*)>(?:<\/p>)?/g, (_, atribut: string) => {
    const baca = (n: string) => atribut.match(new RegExp(`${n}="([^"]*)"`))?.[1] ?? '';
    const g = foto(baca('data-foto'));
    return g.id ? figur(g, baca('alt') || aman(g.alt), baca('title')) : '';
  });

export function susunArtikel(
  baris: { id: string; unggulan: boolean; diubah: string; data: DataArtikel }[],
  kategori: { id: string; nama: string }[],
  foto: (id: string) => Foto,
): Artikel[] {
  const terbit = new Set(baris.map((b) => b.data.slug));
  return baris.map(({ id, unggulan, diubah, data: d }) => {
    const { html, judul } = idJudul(pasangGambar(d.isi, foto));
    const isi = rapikanIsi(lepasTautanMati(html, terbit));
    const namaKategori = kategori.find((k) => k.id === d.kategori)?.nama ?? 'Lainnya';
    const kataKunci = d.kataKunci.split(',').map((k) => k.trim()).filter(Boolean);
    const gambar = foto(d.foto);
    return {
      id,
      judul: d.judul,
      slug: d.slug,
      url: `/artikel/${d.slug}/`,
      kategori: d.kategori,
      namaKategori,
      ringkasan: d.ringkasan,
      penulis: d.penulis,
      tanggal: new Date(d.tanggal),
      diperbarui: diubah.slice(0, 10) > d.tanggal ? new Date(diubah) : undefined,
      gambar: { ...gambar, keterangan: d.fotoKeterangan || undefined },
      kataKunci,
      isi,
      daftarIsi: judul,
      menit: menitBaca(isi),
      seo: { judul: d.seoJudul || d.judul, deskripsi: d.seoDeskripsi || d.ringkasan, ogGambar: gambar.og },
      unggulan,
      indeks: normalkan([d.judul, ...kataKunci, namaKategori, d.ringkasan].join(' ')),
    };
  });
}

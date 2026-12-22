// Satu-satunya pintu data artikel. Halaman hanya mengenal bentuk `Artikel` di bawah ini.
// Saat CMS dipasang: ganti isi `muat()` dengan pengambilan dari CMS yang mengembalikan bentuk yang sama.
import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import type { Foto } from '../content/foto';
import { kategoriArtikel, type KategoriArtikel } from '../content/kategori';
import { lepasTautanMati, menitBaca, normalkan, rapikanIsi } from './artikel-util';

export interface GambarArtikel extends Foto {
  keterangan?: string;
  kredit?: { teks: string; url: string };
}

export interface Artikel {
  id: string;
  judul: string;
  slug: string;
  url: string;
  kategori: KategoriArtikel;
  namaKategori: string;
  ringkasan: string;
  penulis: string;
  tanggal: Date;
  diperbarui?: Date;
  gambar: GambarArtikel;
  kataKunci: string[];
  /** HTML siap tampil, gambar pendukung sudah di tempatnya */
  isi: string;
  daftarIsi: { id: string; teks: string }[];
  menit: number;
  seo: { judul: string; deskripsi: string; ogJudul: string; ogDeskripsi: string; ogGambar: string; kanonis?: string };
  draf: boolean;
  unggulan: boolean;
  tinjauan: string[];
  /** teks yang dicari: judul, kata kunci, kategori, ringkasan */
  indeks: string;
}

/** Draf tampil di `npm run dev` dan build peninjauan (TAMPILKAN_DRAF=1), tidak pernah di build biasa */
export const tampilkanDraf = import.meta.env.DEV || process.env.TAMPILKAN_DRAF === '1';

type GambarMentah = { berkas: ImageMetadata; alt: string } & Pick<GambarArtikel, 'keterangan' | 'kredit'>;

async function siapkanGambar({ berkas, ...lain }: GambarMentah): Promise<GambarArtikel> {
  const g = await getImage({ src: berkas, format: 'webp', quality: 74, widths: [480, 800, 1200, 1800].filter((w) => w <= berkas.width) });
  return { ...lain, src: g.src, srcset: g.srcSet.attribute, w: berkas.width, h: berkas.height };
}

const aman = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const figur = (g: GambarArtikel) => {
  const teks = [
    g.keterangan && aman(g.keterangan),
    g.kredit && `<a href="${aman(g.kredit.url)}">${aman(g.kredit.teks)}</a>`,
  ].filter(Boolean);
  return `<figure><img src="${g.src}" srcset="${g.srcset}" sizes="(max-width: 760px) 100vw, 720px" alt="${aman(g.alt)}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async" />${
    teks.length ? `<figcaption>${teks.join(' ')}</figcaption>` : ''
  }</figure>`;
};

async function muat(): Promise<Artikel[]> {
  const entri = await getCollection('artikel', ({ data }) => tampilkanDraf || data.status === 'terbit');
  const slugTerbit = new Set(entri.map((e) => e.data.slug));
  const daftar = await Promise.all(
    entri.map(async ({ data: d, rendered }): Promise<Artikel> => {
      const [gambar, og, ...pendukung] = await Promise.all([
        siapkanGambar(d.gambar),
        getImage({ src: d.gambar.berkas, format: 'jpg', width: 1200, height: 630, fit: 'cover', quality: 80 }),
        ...d.gambarPendukung.map(siapkanGambar),
      ]);
      const isi = rapikanIsi(lepasTautanMati(rendered?.html ?? '', slugTerbit), pendukung.map(figur));
      const seoJudul = d.seoJudul ?? d.judul;
      const namaKategori = kategoriArtikel[d.kategori];
      return {
        id: d.id,
        judul: d.judul,
        slug: d.slug,
        url: `/artikel/${d.slug}/`,
        kategori: d.kategori,
        namaKategori,
        ringkasan: d.ringkasan,
        penulis: d.penulis,
        tanggal: d.tanggal,
        diperbarui: d.diperbarui,
        gambar,
        kataKunci: d.kataKunci,
        isi,
        daftarIsi: (rendered?.metadata?.headings ?? []).filter((h) => h.depth === 2).map((h) => ({ id: h.slug, teks: h.text })),
        menit: menitBaca(isi),
        seo: {
          judul: seoJudul,
          deskripsi: d.seoDeskripsi,
          ogJudul: d.ogJudul ?? seoJudul,
          ogDeskripsi: d.ogDeskripsi ?? d.seoDeskripsi,
          ogGambar: og.src,
          kanonis: d.kanonis,
        },
        draf: d.status === 'draf',
        unggulan: d.unggulan,
        tinjauan: d.tinjauan,
        indeks: normalkan([d.judul, ...d.kataKunci, namaKategori, d.ringkasan].join(' ')),
      };
    }),
  );
  for (const kunci of ['id', 'slug'] as const) {
    const ganda = daftar.find((a, i) => daftar.findIndex((b) => b[kunci] === a[kunci]) !== i);
    if (ganda) throw new Error(`[artikel] ${kunci} "${ganda[kunci]}" dipakai lebih dari satu artikel`);
  }
  return daftar.sort((a, b) => +b.tanggal - +a.tanggal || a.id.localeCompare(b.id));
}

let cache: Promise<Artikel[]> | undefined;

/** Semua artikel yang boleh tampil, terbaru di depan */
export function getArtikel(): Promise<Artikel[]> {
  if (import.meta.env.DEV) return muat();
  return (cache ??= muat());
}

/** Artikel bertanda `unggulan`; kalau tidak ada, yang terbaru */
export const pilihUnggulan = (semua: Artikel[]) => semua.find((a) => a.unggulan) ?? semua[0];

/** Kategori yang punya artikel, urut seperti di kategori.ts */
export const kategoriTerisi = (semua: Artikel[]) =>
  (Object.keys(kategoriArtikel) as KategoriArtikel[])
    .map((id) => ({ id, nama: kategoriArtikel[id], jumlah: semua.filter((a) => a.kategori === id).length }))
    .filter((k) => k.jumlah > 0);

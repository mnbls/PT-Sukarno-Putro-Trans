// Skema artikel. Satu berkas Markdown di src/content/artikel/ = satu artikel, dan build gagal kalau
// ada isian wajib yang kosong atau salah. Halaman tidak membaca koleksi ini langsung: semuanya lewat
// src/lib/artikel.ts, sehingga sumbernya kelak bisa diganti CMS tanpa menyentuh halaman.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { kategoriArtikel, type KategoriArtikel } from './content/kategori';

const artikel = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/artikel' }),
  schema: ({ image }) => {
    const gambar = z.object({
      berkas: image(),
      alt: z.string().min(5),
      keterangan: z.string().optional(),
      /** wajib diisi bila lisensi foto meminta atribusi */
      kredit: z.object({ teks: z.string(), url: z.url() }).optional(),
    });
    return z.object({
      id: z.string().regex(/^ART-\d{3}$/),
      judul: z.string().max(90),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      kategori: z.enum(Object.keys(kategoriArtikel) as [KategoriArtikel, ...KategoriArtikel[]]),
      ringkasan: z.string().min(60).max(220),
      penulis: z.string().default('Tim Sukarno Putro Trans'),
      tanggal: z.coerce.date(),
      diperbarui: z.coerce.date().optional(),
      gambar,
      /** ditempatkan di isi lewat <!-- gambar 1 -->, <!-- gambar 2 -->, dan seterusnya */
      gambarPendukung: z.array(gambar).default([]),
      kataKunci: z.array(z.string()).default([]),
      seoJudul: z.string().max(60).optional(),
      seoDeskripsi: z.string().min(70).max(160),
      ogJudul: z.string().optional(),
      ogDeskripsi: z.string().optional(),
      /** hanya bila tulisan ini aslinya terbit di alamat lain */
      kanonis: z.url().optional(),
      status: z.enum(['draf', 'terbit']).default('draf'),
      unggulan: z.boolean().default(false),
      /** catatan untuk peninjau; hanya tampil di halaman draf, tidak pernah ikut terbit */
      tinjauan: z.array(z.string()).default([]),
    });
  },
});

export const collections = { artikel };

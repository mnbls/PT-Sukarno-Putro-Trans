// Ambil konten dari Sanity saat build. Tanpa project ID (atau bila Sanity gagal dihubungi),
// konten bawaan dipakai supaya situs tetap bisa dibangun.
import { createClient } from '@sanity/client';
import { armadaBawaan, kontakBawaan, type Kontak, type Truk } from '../content/default';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const client = projectId
  ? createClient({
      projectId,
      dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'production',
      apiVersion: '2024-01-01',
      useCdn: false,
    })
  : null;

async function ambil<T>(query: string): Promise<T | null> {
  if (!client) return null;
  try {
    return await client.fetch<T>(query);
  } catch (err) {
    console.warn(`[cms] gagal mengambil data, pakai konten bawaan: ${(err as Error).message}`);
    return null;
  }
}

let kontakCache: Promise<Kontak> | undefined;
let armadaCache: Promise<Truk[]> | undefined;

export function getKontak(): Promise<Kontak> {
  kontakCache ??= ambil<Partial<Kontak>>(
    `*[_type == "siteSettings"][0]{namaPerusahaan, singkatan, telepon, alamat, kota, jamKantor, email, mapsUrl}`,
  ).then((data) => {
    const isi = Object.fromEntries(Object.entries(data ?? {}).filter(([, v]) => v != null && v !== ''));
    return { ...kontakBawaan, ...isi };
  });
  return kontakCache;
}

export function getArmada(): Promise<Truk[]> {
  armadaCache ??= ambil<Partial<Truk>[]>(
    `*[_type == "truk"] | order(urutan asc){"id": slug.current, nama, volume, kapasitas, cocokUntuk, panjang, tinggi, bentuk, sumbu}`,
  ).then((data) => {
    const valid = (data ?? []).filter((t): t is Truk => Boolean(t.id && t.nama && t.panjang && t.bentuk));
    return valid.length ? valid : armadaBawaan;
  });
  return armadaCache;
}

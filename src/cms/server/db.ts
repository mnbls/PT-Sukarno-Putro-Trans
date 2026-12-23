// Database CMS: Cloudflare D1. Di komputer sendiri datanya ada di .cloudflare/state.
import { env } from 'cloudflare:workers';

export type Nilai = string | number | null;
export type Perintah = string | { sql: string; args: Nilai[] };
type Baris = Record<string, unknown>;
export interface Hasil {
  rows: Baris[];
  rowsAffected: number;
}

const siapkan = (p: Perintah) => (typeof p === 'string' ? env.DB.prepare(p) : env.DB.prepare(p.sql).bind(...p.args));
const hasil = (r: { results?: unknown[]; meta: { changes?: number } }): Hasil => ({ rows: (r.results ?? []) as Baris[], rowsAffected: r.meta.changes ?? 0 });

export const db = {
  execute: async (p: Perintah) => hasil(await siapkan(p).run()),
  /** Semua berhasil, atau tidak ada yang berubah */
  batch: async (p: Perintah[]) => (await env.DB.batch(p.map(siapkan))).map(hasil),
};

export const kini = () => new Date().toISOString();
export const idBaru = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12);

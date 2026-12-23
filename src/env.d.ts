// Jenis dari Cloudflare diambil satu per satu; bila dimuat semua, jenis bawaan browser ikut tertimpa.

declare module 'cloudflare:workers' {
  export const env: {
    DB: import('@cloudflare/workers-types/index.ts').D1Database;
    FOTO: import('@cloudflare/workers-types/index.ts').KVNamespace;
    /** Diminta saat membuat akun pemilik pertama di internet */
    CMS_KODE_AKTIVASI?: string;
  };
}
declare namespace App {
  interface Locals {
    cfContext: { waitUntil(p: Promise<unknown>): void };
    situs: import('./cms/server/situs').Situs;
    pengguna: import('./cms/server/akun').Pengguna | null;
  }
}

// Daftar halaman untuk Google. Artikel yang baru terbit langsung ikut.
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site, locals }) => {
  const artikel = await locals.situs.artikel();
  const halaman = [
    ...['/', '/armada/', '/layanan/', '/profil/', '/artikel/', '/kontak/'].map((url) => ({ url, ubah: undefined })),
    ...artikel.map((a) => ({ url: a.url, ubah: (a.diperbarui ?? a.tanggal).toISOString().slice(0, 10) })),
  ];
  const isi = halaman.map((h) => `<url><loc>${new URL(h.url, site)}</loc>${h.ubah ? `<lastmod>${h.ubah}</lastmod>` : ''}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${isi}</urlset>`, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
};

// Foto unggahan dari KV. Alamatnya berganti setiap kali gambarnya diganti, jadi aman disimpan lama.
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { TIPE } from '../../../cms/server/foto';

export const GET: APIRoute = async ({ params, url, locals }) => {
  const kunci = new Request(url.origin + url.pathname);
  const simpanan = (caches as unknown as { default: Cache }).default;
  const ada = await simpanan.match(kunci);
  if (ada) return new Response(ada.body, ada);
  const tipe = TIPE[params.berkas!.split('.').pop()!];
  const isi = tipe && (await env.FOTO.get(`${params.foto}/${params.berkas}`, 'stream'));
  if (!isi) return new Response('Foto tidak ditemukan', { status: 404 });
  const r = new Response(isi as unknown as BodyInit, { headers: { 'content-type': tipe, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  locals.cfContext.waitUntil(simpanan.put(kunci, r.clone()));
  return r;
};

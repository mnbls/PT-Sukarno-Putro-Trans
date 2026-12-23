// Pintu masuk server. Pengunjung biasa cukup menerima halaman jadi dari database, tanpa menyalakan
// Astro; paket gratis Cloudflare hanya memberi 10 milidetik kerja server per kunjungan.
import { handle } from '@astrojs/cloudflare/handler';
import { cariHalaman, simpanHalaman, TIDAK_ADA } from './cms/server/halaman';
// Dimuat saat server menyala, supaya tidak membebani kunjungan pertama
import './middleware';

const KEPALA = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'SAMEORIGIN',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; frame-src 'self' https://maps.google.com https://www.google.com; connect-src 'self'; form-action 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
};
type Bekal = Parameters<typeof handle>;

/** Halaman jadi; yang belum ada dibuat oleh Astro lalu disimpan */
async function halamanPublik(url: URL, ...[req, env, ctx]: Bekal): Promise<Response> {
  const h = await cariHalaman(url.pathname);
  const kepala = (tipe: string) => ({ 'content-type': tipe, 'cache-control': 'public, max-age=0, must-revalidate' });
  if (h.jadi) return new Response(h.jadi.isi, { status: h.jadi.status, headers: kepala(h.jadi.tipe) });
  // Halaman yang tidak ada selalu dibuat dari alamat yang sama, apa pun yang diketik pengunjung
  const hilang = h.jalur === TIDAK_ADA;
  const r = await handle(hilang ? (new Request(new URL(TIDAK_ADA, url)) as unknown as Bekal[0]) : req, env, ctx);
  const isi = await r.text();
  const tipe = (r.headers.get('content-type') ?? 'text/html').replace(/^text\/html$/, 'text/html; charset=utf-8');
  if (r.status === (hilang ? 404 : 200)) ctx.waitUntil(simpanHalaman(h, isi, r.status, tipe));
  return new Response(isi, { status: r.status, headers: kepala(tipe) });
}

export default {
  async fetch(...bekal: Bekal): Promise<Response> {
    const [req] = bekal;
    // Saat pengembangan, Vite membutuhkan alamat dan sambungan yang dilarang aturan di bawah
    if (import.meta.env.DEV) return (await handle(...bekal)) as unknown as Response;
    const url = new URL(req.url);
    if (url.hostname.startsWith('www.')) return Response.redirect(`https://${url.hostname.slice(4)}${url.pathname}${url.search}`, 301);
    const baca = req.method === 'GET' || req.method === 'HEAD';
    if (baca && !/\/$|\.[a-z0-9]+$/.test(url.pathname)) return Response.redirect(`${url.origin}${url.pathname}/${url.search}`, 308);
    const publik = baca && !/^\/(admin|api|media)\//.test(url.pathname);
    const r = publik ? await halamanPublik(url, ...bekal) : ((await handle(...bekal)) as unknown as Response);
    const jawaban = new Response(r.body, r);
    for (const [k, v] of Object.entries(KEPALA)) jawaban.headers.set(k, v);
    return jawaban;
  },
};

// Menyiapkan isi website, menjaga /admin, dan melayani pratinjau.
import { defineMiddleware } from 'astro:middleware';
import { adaPengguna, siapa } from './cms/server/akun';
import { muatSitus, type Ganti } from './cms/server/situs';
import { cariBagian, bidangArtikel, bidangTruk } from './cms/skema';
import { periksa } from './cms/periksa';
import { bersihkanIsi } from './cms/server/bersihkan';

/** Permintaan yang mengubah data hanya diterima dari halaman website ini sendiri */
function dariSitusSendiri(req: Request): boolean {
  const situs = req.headers.get('sec-fetch-site');
  if (situs) return situs === 'same-origin';
  const asal = req.headers.get('origin');
  return Boolean(asal) && new URL(asal!).host === new URL(req.url).host;
}
const jawab = (pesan: string, status: number) => new Response(JSON.stringify({ pesan }), { status, headers: { 'content-type': 'application/json' } });

/** Isian pratinjau dirapikan seperti saat disimpan, tetapi yang belum lengkap tetap boleh dilihat */
function bacaGanti(mentah: string): Ganti | undefined {
  const g = JSON.parse(mentah);
  if (g.jenis === 'isi') {
    const b = cariBagian(g.kunci);
    return b && { jenis: 'isi', kunci: g.kunci, data: periksa(b.bidang, g.data).bersih };
  }
  if (g.jenis === 'armada') return { jenis: 'armada', id: String(g.id), data: periksa(bidangTruk, g.data).bersih as never };
  if (g.jenis === 'artikel') {
    const data = periksa(bidangArtikel, g.data).bersih;
    return { jenis: 'artikel', id: String(g.id), data: { ...data, kategori: g.data.kategori, slug: 'pratinjau', judul: data.judul || 'Judul artikel', isi: bersihkanIsi(String(g.data.isi ?? '')) } as never };
  }
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { pathname } = ctx.url;
  const api = pathname.startsWith('/api/cms/');
  const admin = pathname === '/admin' || pathname.startsWith('/admin/');
  if (pathname.startsWith('/media/') || pathname.startsWith('/_')) return next();

  if (!admin && !api) {
    ctx.locals.pengguna = null;
    ctx.locals.situs = await muatSitus();
    return next();
  }

  const selesai = (r: Response) => {
    r.headers.set('cache-control', 'private, no-store');
    r.headers.set('x-robots-tag', 'noindex, nofollow');
    return r;
  };
  if (ctx.request.method !== 'GET' && ctx.request.method !== 'HEAD' && !dariSitusSendiri(ctx.request)) return jawab('Permintaan ditolak. Buka lagi halaman pengelola, lalu ulangi.', 403);

  ctx.locals.pengguna = await siapa(ctx.cookies);
  const terbuka = ['/admin/masuk/', '/admin/mulai/', '/api/cms/garam/', '/api/cms/masuk/', '/api/cms/mulai/'].includes(pathname);
  if (!ctx.locals.pengguna && !terbuka) {
    if (api) return jawab('Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.', 401);
    const tujuan = (await adaPengguna()) ? '/admin/masuk/' : '/admin/mulai/';
    return ctx.redirect(pathname.length > 7 && tujuan === '/admin/masuk/' ? `${tujuan}?ke=${encodeURIComponent(pathname)}` : tujuan);
  }

  // Pratinjau: halaman website yang sebenarnya, dengan isian yang belum disimpan
  if (pathname === '/admin/pratinjau/' && ctx.request.method === 'POST') {
    const form = await ctx.request.formData();
    const ganti = bacaGanti(String(form.get('ganti')));
    const ke = String(form.get('ke') ?? '/');
    ctx.locals.situs = await muatSitus(ganti);
    ctx.locals.situs.pratinjau = { sorot: String(form.get('sorot') ?? '') || undefined };
    return selesai(await next(new Request(new URL(/^\/(?!\/|admin|api)/.test(ke) ? ke : '/', ctx.url))));
  }
  return selesai(await next());
});

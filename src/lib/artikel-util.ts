// Fungsi murni untuk artikel: tanpa Astro, supaya bisa dites dan dipakai juga oleh skrip di browser.

/** Huruf kecil tanpa aksen dan tanda baca, supaya "m³" dan "M3" atau "Jawa–Bali" dan "jawa bali" cocok */
export function normalkan(teks: string): string {
  return teks
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Semua kata pencarian harus ada di indeks (indeks sudah dinormalkan) */
export function cocok(indeks: string, kueri: string): boolean {
  return normalkan(kueri)
    .split(' ')
    .every((kata) => indeks.includes(kata));
}

interface Terkait {
  slug: string;
  kategori: string;
  kataKunci: string[];
  tanggal: Date;
}

/** Artikel lain yang paling dekat topiknya: kategori sama dulu, lalu kata kunci yang sama, lalu terbaru */
export function artikelTerkait<T extends Terkait>(ini: Terkait, semua: T[], jumlah = 3): T[] {
  const kunci = new Set(ini.kataKunci.map(normalkan));
  const nilai = (a: T) => (a.kategori === ini.kategori ? 2 : 0) + a.kataKunci.filter((k) => kunci.has(normalkan(k))).length;
  return semua
    .filter((a) => a.slug !== ini.slug)
    .map((a) => ({ a, n: nilai(a) }))
    .sort((x, y) => y.n - x.n || +y.a.tanggal - +x.a.tanggal)
    .slice(0, jumlah)
    .map((x) => x.a);
}

/** Perkiraan waktu baca, 200 kata per menit */
export function menitBaca(html: string): number {
  const kata = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(kata / 200));
}

export function tanggalIndonesia(t: Date): string {
  return t.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * Merapikan HTML hasil Markdown (kelak: hasil CMS) untuk halaman baca:
 * gambar pendukung masuk ke penandanya (sisanya di akhir), tabel bisa digeser di HP,
 * dan tautan keluar tidak membawa akses ke tab asal.
 */
/** Tautan ke artikel yang belum terbit dijadikan teks biasa, supaya tidak ada tautan rusak. */
export function lepasTautanMati(html: string, slugTerbit: Set<string>): string {
  return html.replace(/<a href="\/artikel\/([^/"?#]+)\/?[^"]*"[^>]*>(.*?)<\/a>/gs, (utuh, slug, teks) => (slugTerbit.has(slug) ? utuh : teks));
}

export function rapikanIsi(html: string, gambar: string[] = []): string {
  const terpakai = new Set<number>();
  const isi = html
    .replace(/<!--\s*gambar (\d+)\s*-->/g, (_, n) => {
      const i = Number(n) - 1;
      if (!gambar[i] || terpakai.has(i)) return '';
      terpakai.add(i);
      return gambar[i];
    })
    .replace(/<table>/g, '<div class="tabel" tabindex="0" role="region" aria-label="Tabel"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
  return isi + gambar.filter((_, i) => !terpakai.has(i)).join('');
}

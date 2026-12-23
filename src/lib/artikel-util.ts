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

/** Tautan ke artikel yang belum terbit dijadikan teks biasa, supaya tidak ada tautan rusak. */
export function lepasTautanMati(html: string, slugTerbit: Set<string>): string {
  return html.replace(/<a href="\/artikel\/([^/"?#]+)\/?[^"]*"[^>]*>(.*?)<\/a>/gs, (utuh, slug, teks) => (slugTerbit.has(slug) ? utuh : teks));
}

/** Beri id pada setiap subjudul, dan kumpulkan yang tingkat dua untuk daftar isi */
export function idJudul(html: string): { html: string; judul: { id: string; teks: string }[] } {
  const judul: { id: string; teks: string }[] = [];
  const dipakai = new Set<string>();
  const hasil = html.replace(/<h([23])[^>]*>(.*?)<\/h\1>/gs, (_, tingkat, isi: string) => {
    const teks = isi.replace(/<[^>]+>/g, '').trim();
    if (!teks) return '';
    const dasar = normalkan(teks.replace(/&[a-z]+;|&#\d+;/g, ' ')).replace(/ /g, '-') || 'bagian';
    let id = dasar;
    for (let n = 2; dipakai.has(id); n++) id = `${dasar}-${n}`;
    dipakai.add(id);
    if (tingkat === '2') judul.push({ id, teks: teks.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>') });
    return `<h${tingkat} id="${id}">${isi}</h${tingkat}>`;
  });
  return { html: hasil, judul };
}

/** Tabel bisa digeser di HP, dan tautan keluar membuka tab baru tanpa membawa akses ke tab asal */
export function rapikanIsi(html: string): string {
  return html
    .replace(/<table>/g, '<div class="tabel" tabindex="0" role="region" aria-label="Tabel"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
}

/** Artikel pilihan admin; kalau tidak ada, yang terbaru */
export const pilihUnggulan = <T extends { unggulan: boolean }>(semua: T[]): T | undefined => semua.find((a) => a.unggulan) ?? semua[0];

/** Kategori yang punya artikel, urut seperti di dashboard */
export const kategoriTerisi = (semua: { kategori: string }[], daftar: { id: string; nama: string }[]) =>
  daftar.map((k) => ({ id: k.id, nama: k.nama, jumlah: semua.filter((a) => a.kategori === k.id).length })).filter((k) => k.jumlah > 0);

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { artikelTerkait, cocok, menitBaca, normalkan, rapikanIsi, lepasTautanMati, tanggalIndonesia } from './artikel-util.ts';

test('pencarian mengabaikan huruf besar, tanda baca, dan urutan kata', () => {
  const indeks = normalkan('Mengenal Perbedaan CDD Standar dan CDD Long 25 m³ Armada & Kendaraan');
  assert.ok(cocok(indeks, 'long cdd'));
  assert.ok(cocok(indeks, 'M3'));
  assert.ok(cocok(indeks, 'armada kendaraan'));
  assert.ok(cocok(indeks, '  '));
  assert.ok(!cocok(indeks, 'cdd wingbox'));
});

test('artikel terkait: kategori sama, lalu kata kunci, tanpa dirinya sendiri', () => {
  const t = new Date('2026-01-01');
  const a = (slug: string, kategori: string, kataKunci: string[] = []) => ({ slug, kategori, kataKunci, tanggal: t });
  const semua = [a('ini', 'x', ['GPS']), a('lain', 'y'), a('kunci', 'y', ['gps']), a('sama', 'x')];
  assert.deepEqual(artikelTerkait(semua[0], semua, 3).map((s) => s.slug), ['sama', 'kunci', 'lain']);
});

test('gambar pendukung masuk ke penanda, sisanya di akhir', () => {
  assert.equal(rapikanIsi('<p>a</p><!-- gambar 1 --><p>b</p>', ['[1]', '[2]']), '<p>a</p>[1]<p>b</p>[2]');
  assert.equal(rapikanIsi('<!-- gambar 9 -->'), '');
});

test('hanya tautan keluar yang membuka tab baru', () => {
  assert.equal(
    rapikanIsi('<a href="/armada/">x</a><a href="https://a.id/">y</a>'),
    '<a href="/armada/">x</a><a href="https://a.id/" target="_blank" rel="noopener">y</a>',
  );
});

test('tanggal dan waktu baca', () => {
  assert.equal(tanggalIndonesia(new Date('2026-12-22')), '22 Desember 2026');
  assert.equal(menitBaca(`<p>${'kata '.repeat(600)}</p>`), 3);
});

test('tautan ke artikel yang belum terbit jadi teks', () => {
  const html = '<a href="/artikel/a/">A</a> <a href="/artikel/b/"><em>B</em></a> <a href="/armada/">C</a>';
  assert.equal(lepasTautanMati(html, new Set(['a'])), '<a href="/artikel/a/">A</a> <em>B</em> <a href="/armada/">C</a>');
});

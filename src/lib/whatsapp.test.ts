import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nomorWa, pesanPenawaran, urlWa } from './whatsapp.ts';

test('nomor lokal dan internasional jadi format wa.me', () => {
  assert.equal(nomorWa('0851-7418-4774'), '6285174184774');
  assert.equal(nomorWa('+62 851 7418 4774'), '6285174184774');
});

test('pesan penawaran melewati isian kosong', () => {
  const pesan = pesanPenawaran({ truk: 'CDD Long', dari: 'Sukoharjo', tujuan: '' });
  assert.equal(pesan, 'Halo SPT, saya ingin minta penawaran sewa truk.\nJenis truk: CDD Long\nMuat dari: Sukoharjo');
});

test('url wa meng-encode pesan', () => {
  assert.equal(urlWa('0851-7418-4774', 'a b'), 'https://wa.me/6285174184774?text=a%20b');
});

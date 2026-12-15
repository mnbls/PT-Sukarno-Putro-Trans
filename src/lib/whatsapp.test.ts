import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nomorWa, pesanPenawaran, urlWa } from './whatsapp.ts';

test('nomor lokal dan internasional jadi format wa.me', () => {
  assert.equal(nomorWa('0813-2882-2001'), '6281328822001');
  assert.equal(nomorWa('+62 813 2882 2001'), '6281328822001');
});

test('pesan penawaran melewati isian kosong', () => {
  const pesan = pesanPenawaran({ truk: 'CDD Long', dari: 'Sukoharjo', tujuan: '' });
  assert.equal(pesan, 'Halo SPT, saya ingin minta penawaran sewa truk.\nJenis truk: CDD Long\nMuat dari: Sukoharjo');
});

test('url wa meng-encode pesan', () => {
  assert.equal(urlWa('0813-2882-2001', 'a b'), 'https://wa.me/6281328822001?text=a%20b');
});

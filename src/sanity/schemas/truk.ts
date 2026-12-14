import { defineField, defineType } from 'sanity';

export const truk = defineType({
  name: 'truk',
  title: 'Armada',
  type: 'document',
  fields: [
    defineField({ name: 'nama', title: 'Nama jenis truk', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'ID',
      type: 'slug',
      options: { source: 'nama' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'volume', title: 'Volume (m³)', type: 'string', description: 'Contoh: 35–40' }),
    defineField({ name: 'kapasitas', title: 'Kapasitas (ton)', type: 'string', description: 'Contoh: 10–12' }),
    defineField({ name: 'cocokUntuk', title: 'Cocok untuk', type: 'text', rows: 2 }),
    defineField({
      name: 'panjang',
      title: 'Panjang truk (meter)',
      type: 'number',
      description: 'Perkiraan, untuk menggambar siluet berskala.',
      validation: (r) => r.required().min(3).max(14),
    }),
    defineField({ name: 'tinggi', title: 'Tinggi bak (meter)', type: 'number', initialValue: 2.2 }),
    defineField({
      name: 'bentuk',
      title: 'Bentuk',
      type: 'string',
      options: { list: ['pikap', 'box', 'wingbox'] },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'sumbu', title: 'Jumlah sumbu roda', type: 'number', options: { list: [2, 3] }, initialValue: 2 }),
    defineField({ name: 'urutan', title: 'Urutan tampil', type: 'number' }),
  ],
  orderings: [{ title: 'Urutan', name: 'urutan', by: [{ field: 'urutan', direction: 'asc' }] }],
});

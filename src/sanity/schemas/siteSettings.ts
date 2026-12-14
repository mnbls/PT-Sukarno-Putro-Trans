import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Kontak & Alamat',
  type: 'document',
  fields: [
    defineField({ name: 'namaPerusahaan', title: 'Nama perusahaan', type: 'string' }),
    defineField({ name: 'singkatan', title: 'Singkatan (di kabin truk)', type: 'string' }),
    defineField({
      name: 'telepon',
      title: 'Nomor WhatsApp / telepon',
      type: 'string',
      description: 'Contoh: 0851-7418-4774. Dipakai untuk semua tombol WhatsApp.',
    }),
    defineField({ name: 'alamat', title: 'Alamat (jalan)', type: 'string' }),
    defineField({ name: 'kota', title: 'Kota, provinsi, kode pos', type: 'string' }),
    defineField({ name: 'jamKantor', title: 'Jam kantor', type: 'string' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'mapsUrl', title: 'Link Google Maps', type: 'url' }),
  ],
  preview: { prepare: () => ({ title: 'Kontak & Alamat' }) },
});

// Isi website sebelum pernah diubah lewat CMS. Dipakai untuk bagian yang belum pernah disimpan,
// dan sebagai cadangan penuh bila database belum disambungkan. Jangan menambah klaim yang belum
// dikonfirmasi perusahaan (sumber: wawancara 2026, docs/data-perusahaan.md).

export const isiBawaan = {
  'beranda.hero': {
    judul: 'Sewa truk charter untuk\npabrik Jawa–Bali,\npasti dan\nterpantau.',
    deskripsi: 'Satu truk utuh untuk kiriman Anda, lengkap dengan sopir dan BBM. Data sopir dikirim sebelum berangkat, posisi truk bisa dipantau 24 jam.',
    foto: 'hero',
    catatan: 'PT. Sukarno Putro Trans · Sukoharjo',
  },
  'beranda.angka': {
    daftar: [
      { angka: '2009', label: 'Usaha mulai berjalan' },
      { angka: '±40', label: 'Truk siap jalan' },
      { angka: '±50', label: 'Sopir bergiliran' },
      { angka: '24 jam', label: 'Posisi truk terpantau' },
    ],
  },
  'beranda.tentang': {
    judul: 'Usaha keluarga dari Sukoharjo yang tumbuh bersama pabrik.',
    isi: 'Sukarno Putro Trans dirintis sejak 2009 dan resmi menjadi PT pada 27 November 2017. Kami fokus pada satu layanan: charter truk penuh untuk satu klien setiap kali jalan, lengkap dengan sopir dan BBM. Tidak ada barang campuran, tidak ada muatan titipan.\n\nKlien kami pabrik yang mengirim hasil produksi antarkota. Yang mereka butuhkan adalah harga bersaing dan jadwal yang pasti, jadi setiap pengiriman kami buat terbuka dari muat sampai bongkar.',
    foto: 'tentang',
    angka: [
      { angka: '2017', label: 'Resmi berbadan PT' },
      { angka: '±13.000', label: 'Km sekali servis rutin' },
      { angka: '2020+', label: 'Tahun mayoritas unit' },
    ],
  },
  'beranda.jangkauan': {
    judul: 'Satu kantor di Sukoharjo, rute ke seluruh Jawa dan Bali.',
    deskripsi: 'Satu truk berangkat khusus untuk kiriman Anda, ke tujuan Anda di Jawa dan Bali. Jarak dan kebutuhan tol sudah dihitung di harga sejak awal.',
  },
  'beranda.bukti': { judul: 'Anda tahu siapa sopirnya dan di mana truk Anda sekarang.' },
  'beranda.armada': {
    judul: 'Dari pikap 1 ton sampai wingbox 18 ton.',
    deskripsi: 'Sekitar 40 truk, mayoritas keluaran 2020 ke atas dan diservis tiap ±13.000 km. Muatan selalu sesuai batas, jadi aman di jembatan timbang.',
  },
  'beranda.alur': {
    judul: 'Enam tahap, tanpa ada yang ditutupi.',
    deskripsi: 'Setiap tahap punya bukti yang bisa Anda pegang, dari order pertama sampai tagihan lunas.',
  },
  'beranda.kendala': { judul: 'Masalah di jalan dibereskan, bukan disembunyikan.', foto: 'kontak' },
  'beranda.faq': {
    judul: 'Yang sering ditanyakan pabrik sebelum order.',
    deskripsi: 'Belum menemukan jawabannya? Admin kami membalas lewat WhatsApp, termasuk di luar jam kantor.',
    daftar: [
      { tanya: 'Bagaimana harga sewa truk dihitung?', jawab: 'Harga dihitung dari kubikasi, tonase, rute, dan kebutuhan tol. Kirim rute dan perkiraan muatan lewat WhatsApp, admin membalas dengan pilihan truk dan harganya.' },
      { tanya: 'Apakah harga sudah termasuk sopir dan BBM?', jawab: 'Ya. Setiap sewa adalah satu truk utuh lengkap dengan sopir dan BBM.' },
      { tanya: 'Bisakah barang saya digabung dengan muatan lain supaya lebih murah?', jawab: 'Tidak. SPT hanya melayani charter penuh: satu truk untuk satu klien setiap kali jalan, tanpa barang campuran atau titipan. Untuk kiriman kecil, ada pikap Bingfeng berkapasitas 1–1,5 ton.' },
      { tanya: 'Ke mana saja truk SPT bisa jalan?', jawab: 'Ke tujuan di seluruh Jawa dan Bali. Truk berangkat dari Sukoharjo, Jawa Tengah.' },
      { tanya: 'Bagaimana saya tahu truk dan barang saya aman?', jawab: 'Sebelum berangkat Anda menerima nomor polisi, KTP, SIM, STNK, dan nomor telepon sopir. Ada foto saat truk tiba dan saat barang dimuat, dan posisi truk bisa Anda pantau sendiri lewat link GPS yang berlaku 24 jam.' },
      { tanya: 'Apa yang terjadi kalau truk mogok atau ada kecelakaan?', jawab: 'Kalau barang mendesak, SPT mengirim truk susulan atau minta bantuan rekanan ekspedisi terdekat. Setiap kejadian dicatat dalam berita acara yang ditandatangani dua pihak, lalu ganti rugi dibayarkan sesuai isinya.' },
      { tanya: 'Kapan pembayaran dilakukan?', jawab: 'Tagihan dikirim setelah pengiriman selesai, sesuai harga yang disepakati di awal. Pembayaran menutup satu order.' },
      { tanya: 'Bolehkah saya datang langsung ke kantor?', jawab: 'Boleh. Kantor ada di {alamat}. {jam kantor}' },
    ],
  },
  'beranda.penawaran': {
    judul: 'Tulis rutenya, kami hitungkan.',
    deskripsi: 'Harga dihitung dari kubikasi, tonase, rute, dan kebutuhan tol. Lebih suka datang langsung? Kantor kami di Wirun, Mojolaban.',
  },
  'umum.ajakan': {
    judul: 'Truk siap jalan, datanya jelas sebelum berangkat.',
    deskripsi: 'Ceritakan rute dan muatan Anda. Admin membalas dengan pilihan truk dan harga.',
    foto: 'cta',
  },
  'beranda.google': {
    judul: 'Sewa Truk Charter untuk Pabrik, Jawa–Bali | Sukarno Putro Trans',
    deskripsi: 'Sewa truk charter dengan sopir dan BBM untuk pabrik di Jawa–Bali. Data sopir dikirim sebelum berangkat, posisi truk dipantau 24 jam. Kantor di Sukoharjo.',
  },

  'armada.hero': {
    judul: 'Pilih truk sesuai muatan Anda.',
    deskripsi: 'Sekitar 40 truk dari pikap Bingfeng sampai Wingbox Tronton 18 ton. Setiap unit disewa utuh untuk satu klien, lengkap dengan sopir dan BBM.',
    foto: 'armada',
  },
  'armada.katalog': {
    judul: 'Dari pikap sampai wingbox tiga sumbu.',
    deskripsi: 'Klik “Minta penawaran” pada truk yang Anda incar. Jenis truknya langsung terisi di form.',
  },
  'armada.spesifikasi': {
    judul: 'Volume dan kapasitas per jenis.',
    catatan: 'Semua unit diservis rutin tiap ±13.000 km. Unit Euro 4 diservis di bengkel resmi. Muatan tidak melebihi batas tiap jenis.',
  },
  'armada.penawaran': { judul: 'Tulis muatan dan rutenya, admin pilihkan yang paling hemat.' },
  'armada.google': {
    judul: 'Armada Truk: CDD, Fuso, Wingbox Tronton',
    deskripsi: 'Enam jenis truk charter dengan sopir dan BBM: Bingfeng, CDD 18–25 m³, Fuso 35–46 m³, sampai Wingbox Tronton 50 m³ / 18 ton. Pilih sesuai muatan Anda.',
  },

  'layanan.hero': {
    judul: 'Satu layanan, dikerjakan dengan terbuka.',
    deskripsi: 'Kami hanya melayani charter truk penuh: satu truk untuk satu klien setiap kali jalan. Bukan ekspedisi barang campuran.',
    foto: 'layanan',
  },
  'layanan.charter': {
    judul: 'Truknya untuk Anda saja, dari muat sampai bongkar.',
    deskripsi: 'Karena truk tidak dibagi dengan klien lain, barang Anda tidak ikut transit dan jadwal berangkat mengikuti kebutuhan pabrik. Harga dihitung dari kubikasi, tonase, rute, dan kebutuhan tol.',
    termasuk: [
      { teks: 'Satu truk utuh khusus untuk muatan Anda' },
      { teks: 'Sopir berpengalaman, dengan sopir cadangan' },
      { teks: 'BBM sudah termasuk' },
      { teks: 'Rute ke seluruh Jawa dan Bali' },
    ],
    foto: 'armada',
  },
  'layanan.terima': {
    judul: 'Yang Anda terima di setiap pengiriman.',
    poin: [
      { judul: 'Data sopir & truk', isi: 'Nomor polisi, KTP, SIM, STNK, dan nomor sopir dikirim sebelum berangkat.' },
      { judul: 'Foto tiba & muat', isi: 'Foto saat truk tiba di lokasi dan saat barang selesai dimuat.' },
      { judul: 'Link GPS 24 jam', isi: 'Pantau sendiri posisi truk tanpa harus menelepon sopir.' },
      { judul: 'Respons 24 jam', isi: 'Admin siaga, dan kendala di jalan dilaporkan saat itu juga.' },
    ],
  },
  'layanan.kendala': {
    judul: 'Masalah di jalan dibereskan, bukan disembunyikan.',
    deskripsi: 'Armada diservis tiap ±13.000 km supaya kendala jarang terjadi. Kalau tetap terjadi, ini yang kami lakukan.',
    langkah: [
      { judul: 'Truk pengganti', isi: 'Kalau truk mogok dan barang mendesak, kami kirim truk susulan atau minta bantuan rekanan ekspedisi terdekat.' },
      { judul: 'Berita acara dua pihak', isi: 'Setiap kejadian di jalan dicatat dalam berita acara yang ditandatangani SPT dan klien.' },
      { judul: 'Ganti rugi yang jelas', isi: 'Setelah berita acara disepakati, ganti rugi dibayarkan sesuai isinya.' },
    ],
  },
  'layanan.alur': {
    judul: 'Order, muat, jalan, bongkar, tagihan, bayar.',
    tahap: [
      { judul: 'Order', isi: 'Hubungi admin lewat WhatsApp atau telepon. Sebutkan rute, muatan, dan tanggal. Harga dihitung dari kubikasi, tonase, rute, dan kebutuhan tol.' },
      { judul: 'Muat', isi: 'Sebelum berangkat Anda menerima data sopir dan truk. Ada foto saat truk tiba dan saat barang dimuat.' },
      { judul: 'Perjalanan', isi: 'Pantau posisi truk sendiri lewat link GPS yang berlaku 24 jam. Admin siaga kalau ada pertanyaan.' },
      { judul: 'Bongkar', isi: 'Barang dibongkar di tujuan. Kalau ada kendala di jalan, kami laporkan terbuka, bukan setelah barang sampai.' },
      { judul: 'Tagihan', isi: 'Tagihan dikirim setelah pengiriman selesai, sesuai harga yang disepakati di awal.' },
      { judul: 'Bayar', isi: 'Pembayaran menutup satu order. Truk siap untuk kiriman Anda berikutnya.' },
    ],
    fotoMuat: 'layanan',
    fotoJalan: 'profil',
    fotoBongkar: 'armada',
  },
  'layanan.google': {
    judul: 'Layanan Sewa Truk Charter dan Alur Kerja',
    deskripsi: 'Charter truk penuh dengan sopir dan BBM untuk pabrik di Jawa–Bali: data sopir sebelum berangkat, foto saat muat, dan link GPS 24 jam.',
  },

  'profil.hero': {
    judul: 'Usaha keluarga yang tumbuh bersama pabrik.',
    deskripsi: 'Dirintis sejak 2009 dan resmi menjadi PT pada 27 November 2017, dari Wirun, Mojolaban, Sukoharjo.',
    foto: 'profil',
  },
  'profil.cerita': {
    judul: 'Mulai dari teman, kenalan, dan saudara.',
    isi: 'Sukarno Putro Trans didirikan dengan semangat kekeluargaan: membuka lapangan kerja bagi teman, kenalan, dan saudara. Semangat itu masih terasa di cara kami bekerja. Sopir bekerja bergiliran, ada sopir cadangan yang kami percaya, dan setiap kendala di jalan dibicarakan terbuka dengan klien.\n\nKlien kami adalah pabrik yang butuh truk untuk mengirim hasil produksi antarkota. Bagi mereka yang terpenting adalah harga yang bersaing dan jadwal yang pasti. Karena itu kami fokus pada satu jenis layanan: charter truk penuh, lengkap dengan sopir dan BBM, untuk satu klien setiap kali jalan.',
  },
  'profil.sejarah': {
    daftar: [
      { tahun: '2009', isi: 'Usaha sewa truk dirintis Pak Joko dari Wirun, Mojolaban, Sukoharjo.' },
      { tahun: '2017', isi: 'Resmi berbadan hukum sebagai PT. Sukarno Putro Trans pada 27 November 2017.' },
      { tahun: 'Kini', isi: 'Sekitar 40 truk dan 50 sopir melayani kiriman pabrik ke seluruh Jawa dan Bali.' },
    ],
  },
  'profil.visimisi': { visi: '', misi: [] as { teks: string }[] },
  'profil.identitas': {
    daftar: [
      { label: 'Bentuk usaha', isi: 'Perseroan Terbatas (PT)' },
      { label: 'Berdiri', isi: '27 November 2017, usaha berjalan sejak 2009' },
      { label: 'Bidang', isi: 'Logistik dan transportasi: sewa truk charter' },
      { label: 'Wilayah', isi: 'Jawa dan Bali' },
      { label: 'Klien', isi: 'Pabrik dan industri' },
      { label: 'Armada', isi: 'Sekitar 40 unit, mayoritas keluaran 2020 ke atas' },
      { label: 'Sopir', isi: 'Sekitar 50 orang, dengan sistem rotasi dan sopir cadangan' },
    ],
  },
  'profil.kantor': {
    judul: 'Silakan datang langsung.',
    deskripsi: 'Banyak klien kami datang ke kantor sebelum order pertama. Kami senang menunjukkan armada dan cara kerja kami.',
  },
  'profil.google': {
    judul: 'Profil Perusahaan',
    deskripsi: 'Sukarno Putro Trans, sewa truk charter di Sukoharjo untuk pabrik di Jawa–Bali. Usaha berjalan sejak 2009, resmi berbadan PT sejak 2017.',
  },

  'kontak.info': {
    whatsapp: '0813-2882-2001',
    telepon: '0813-2882-2001',
    surel: '',
    alamat: 'Jl. Pramuka No.83, Pabrik, Wirun, Kec. Mojolaban',
    kota: 'Kabupaten Sukoharjo, Jawa Tengah 57554',
    jamKantor: 'Kantor tutup pukul 16.00. Order dan pemantauan dilayani 24 jam.',
    mapsUrl: 'https://www.google.com/maps/place/PT.+SUKARNO+PUTRO+TRANS/@-7.5950844,110.8497585,17z',
  },
  'kontak.medsos': { instagram: '', facebook: '', tiktok: '', youtube: '', linkedin: '' },
  'kontak.hero': {
    judul: 'Minta penawaran, atau mampir ke kantor.',
    deskripsi: 'Isi form singkat di bawah, pesannya langsung tersusun di WhatsApp. Order dan pemantauan dilayani 24 jam.',
    foto: 'kontak',
  },
  'kontak.google': {
    judul: 'Kontak dan Minta Penawaran',
    deskripsi: 'Minta penawaran sewa truk charter lewat WhatsApp, atau datang ke kantor PT. Sukarno Putro Trans di Jl. Pramuka No.83, Wirun, Mojolaban, Sukoharjo.',
  },

  'artikel.hero': {
    judul: 'Wawasan Seputar Transportasi dan Logistik',
    deskripsi: 'Temukan informasi, tips, dan wawasan seputar transportasi, pengiriman barang, serta perkembangan industri logistik bersama Sukarno Putro Trans.',
  },
  'artikel.ajakan': {
    judul: 'Memerlukan layanan pengiriman barang untuk kebutuhan bisnis Anda?',
    deskripsi: 'Ceritakan rute dan muatannya. Admin membalas dengan pilihan truk dan harga.',
  },
  // `id` dibuat sekali dan tidak ikut berubah saat namanya diganti, jadi artikel tidak kehilangan kategori
  'artikel.kategori': {
    daftar: [
      { id: 'transportasi-logistik', nama: 'Transportasi & Logistik' },
      { id: 'tips-pengiriman', nama: 'Tips Pengiriman' },
      { id: 'armada-kendaraan', nama: 'Armada & Kendaraan' },
      { id: 'informasi-perusahaan', nama: 'Informasi Perusahaan' },
      { id: 'edukasi-bisnis', nama: 'Edukasi Bisnis' },
    ],
  },
  'artikel.google': {
    judul: 'Artikel Transportasi dan Logistik',
    deskripsi: 'Informasi, tips, dan wawasan seputar transportasi, pilihan armada truk, dan pengiriman barang untuk pabrik dan bisnis di Jawa dan Bali.',
  },

  'pengaturan.identitas': { nama: 'PT. Sukarno Putro Trans', singkatan: 'SPT', logo: 'logo', logoTerang: 'logo-terang', ikon: 'ikon' },
  'pengaturan.footer': {
    deskripsi: 'Sewa truk charter lengkap dengan sopir dan BBM untuk pabrik di Jawa dan Bali. Usaha berjalan sejak 2009.',
    lokasi: 'Wirun, Mojolaban, Sukoharjo',
  },
  'pengaturan.bagikan': { foto: 'bagikan' },
  'pengaturan.hilang': {
    judul: 'Sepertinya salah belok.',
    deskripsi: 'Halaman ini tidak ada atau sudah dipindah. Kembali ke beranda, atau langsung minta penawaran.',
    foto: 'kontak',
  },
};
export type IsiSitus = typeof isiBawaan;
export type KunciIsi = keyof IsiSitus;

export interface DataTruk {
  nama: string;
  kategori: 'pikap' | 'box' | 'wingbox';
  volume: string;
  kapasitas: string;
  deskripsi: string;
  keunggulan: { teks: string }[];
  foto: string;
  fotoContoh: boolean;
  galeri: { foto: string }[];
}

export interface DataArtikel {
  judul: string;
  slug: string;
  kategori: string;
  ringkasan: string;
  penulis: string;
  tanggal: string;
  foto: string;
  fotoKeterangan: string;
  isi: string;
  kataKunci: string;
  seoJudul: string;
  seoDeskripsi: string;
}
export const penulisBawaan = 'Tim Sukarno Putro Trans';

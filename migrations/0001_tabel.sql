-- Tabel CMS. Tidak ada kata sandi di sini: kolom sandi berisi sidik, lihat src/cms/sandi.ts
CREATE TABLE meta (
  kunci TEXT PRIMARY KEY,
  nilai TEXT NOT NULL
);
CREATE TABLE isi (
  kunci TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  diubah TEXT NOT NULL,
  oleh TEXT
);
CREATE TABLE armada (
  id TEXT PRIMARY KEY,
  urutan INTEGER NOT NULL,
  tampil INTEGER NOT NULL DEFAULT 1,
  data TEXT NOT NULL,
  diubah TEXT NOT NULL,
  oleh TEXT,
  dihapus TEXT
);
CREATE TABLE artikel (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draf','terbit')),
  unggulan INTEGER NOT NULL DEFAULT 0,
  tanggal TEXT NOT NULL,
  data TEXT NOT NULL,
  dibuat TEXT NOT NULL,
  diubah TEXT NOT NULL,
  oleh TEXT,
  dihapus TEXT
);
CREATE UNIQUE INDEX artikel_slug ON artikel (slug) WHERE dihapus IS NULL;
CREATE TABLE foto (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  w INTEGER NOT NULL,
  h INTEGER NOT NULL,
  ukuran TEXT NOT NULL,
  og TEXT,
  ikon TEXT,
  kredit_teks TEXT,
  kredit_url TEXT,
  besar INTEGER,
  dibuat TEXT NOT NULL,
  oleh TEXT
);
CREATE TABLE pengguna (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  surel TEXT NOT NULL UNIQUE,
  sandi TEXT NOT NULL,
  peran TEXT NOT NULL CHECK (peran IN ('pemilik','staf')),
  aktif INTEGER NOT NULL DEFAULT 1,
  dibuat TEXT NOT NULL,
  terakhir_masuk TEXT
);
CREATE TABLE sesi (
  sidik TEXT PRIMARY KEY,
  pengguna_id TEXT NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  kedaluwarsa TEXT NOT NULL
);
CREATE TABLE percobaan (
  kunci TEXT NOT NULL,
  waktu TEXT NOT NULL
);
CREATE INDEX percobaan_kunci ON percobaan (kunci, waktu);
CREATE TABLE riwayat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  jenis TEXT NOT NULL,
  objek TEXT NOT NULL,
  judul TEXT NOT NULL,
  aksi TEXT NOT NULL,
  sebelum TEXT,
  waktu TEXT NOT NULL,
  oleh TEXT
);
CREATE INDEX riwayat_objek ON riwayat (jenis, objek, id);
CREATE TABLE halaman (
  jalur TEXT PRIMARY KEY,
  versi TEXT NOT NULL,
  status INTEGER NOT NULL,
  tipe TEXT NOT NULL,
  isi TEXT NOT NULL
);

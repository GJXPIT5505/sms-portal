DROP TABLE IF EXISTS action_items;
DROP TABLE IF EXISTS evaluation_points;
DROP TABLE IF EXISTS expense_items;
DROP TABLE IF EXISTS income_items;
DROP TABLE IF EXISTS finance_events;
DROP TABLE IF EXISTS feedbacks;
DROP TABLE IF EXISTS participants;
DROP TABLE IF EXISTS materials;
DROP TABLE IF EXISTS batches;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS admins;

CREATE TABLE admins (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT
);

CREATE TABLE classes (
  id TEXT PRIMARY KEY,
  nama_kelas TEXT NOT NULL,
  tagline TEXT,
  deskripsi_singkat TEXT,
  warna_tema TEXT,
  urutan INTEGER,
  trainer_utama TEXT
);

CREATE TABLE batches (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  nama_batch TEXT NOT NULL,
  tanggal_mulai TEXT,
  tanggal_selesai TEXT,
  lokasi TEXT,
  status TEXT,
  url_template_sertifikat TEXT,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);

CREATE TABLE materials (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  batch_id TEXT,
  judul TEXT NOT NULL,
  deskripsi TEXT,
  tipe TEXT,
  url_file TEXT,
  hari_ke INTEGER,
  urutan_sesi INTEGER,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

CREATE TABLE participants (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  email TEXT,
  no_wa TEXT,
  nomor_wa TEXT,
  asal_yayasan_sekolah TEXT,
  batch_id TEXT NOT NULL,
  token_pribadi TEXT UNIQUE NOT NULL,
  token_unlock_kelas_lain TEXT,
  status_sertifikat TEXT,
  url_sertifikat TEXT,
  nomor_sertifikat TEXT,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

CREATE TABLE feedbacks (
  id TEXT PRIMARY KEY,
  participant_id TEXT,
  class_id TEXT NOT NULL,
  batch_id TEXT NOT NULL,
  rating INTEGER,
  pesan TEXT,
  tanggal TEXT,
  FOREIGN KEY (participant_id) REFERENCES participants(id) ON DELETE SET NULL,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

CREATE TABLE finance_events (
  id TEXT PRIMARY KEY,
  nama_acara TEXT NOT NULL,
  class_id TEXT,
  batch_id TEXT,
  tanggal_mulai TEXT,
  tanggal_selesai TEXT,
  status TEXT,
  lokasi_kegiatan TEXT,
  penyelenggara TEXT,
  penyusun_laporan TEXT,
  tujuan_kegiatan TEXT,
  latar_belakang TEXT,
  sasaran_peserta TEXT,
  tanggal_pembuatan_lpj TEXT,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL
);

CREATE TABLE income_items (
  id TEXT PRIMARY KEY,
  finance_event_id TEXT NOT NULL,
  no_urut INTEGER,
  jenis TEXT,
  nama TEXT,
  qty INTEGER,
  harga_satuan INTEGER,
  jumlah INTEGER,
  metode TEXT,
  keterangan TEXT,
  link_bukti TEXT,
  FOREIGN KEY (finance_event_id) REFERENCES finance_events(id) ON DELETE CASCADE
);

CREATE TABLE expense_items (
  id TEXT PRIMARY KEY,
  finance_event_id TEXT NOT NULL,
  no_urut INTEGER,
  kategori TEXT,
  nama_item TEXT,
  qty INTEGER,
  harga_satuan INTEGER,
  jumlah INTEGER,
  keterangan TEXT,
  link_bukti TEXT,
  FOREIGN KEY (finance_event_id) REFERENCES finance_events(id) ON DELETE CASCADE
);

CREATE TABLE evaluation_points (
  id TEXT PRIMARY KEY,
  finance_event_id TEXT NOT NULL,
  kategori TEXT,
  temuan TEXT,
  prioritas TEXT,
  FOREIGN KEY (finance_event_id) REFERENCES finance_events(id) ON DELETE CASCADE
);

CREATE TABLE action_items (
  id TEXT PRIMARY KEY,
  finance_event_id TEXT NOT NULL,
  evaluation_point_id TEXT,
  aksi TEXT,
  pic_usulan TEXT,
  target_waktu TEXT,
  prioritas TEXT,
  FOREIGN KEY (finance_event_id) REFERENCES finance_events(id) ON DELETE CASCADE,
  FOREIGN KEY (evaluation_point_id) REFERENCES evaluation_points(id) ON DELETE SET NULL
);

CREATE TABLE registrations (
  id TEXT PRIMARY KEY,
  batch_id TEXT,
  email TEXT NOT NULL,
  nama_lengkap TEXT NOT NULL,
  nama_panggilan TEXT,
  nomor_wa TEXT NOT NULL,
  jenis_kelamin TEXT,
  punya_yayasan TEXT,
  nama_lembaga TEXT,
  alamat_lembaga TEXT,
  provinsi TEXT,
  kota_kabupaten TEXT,
  program_pendidikan TEXT,
  tahun_berdiri TEXT,
  posisi_jabatan TEXT,
  harapan_training TEXT,
  sumber_info TEXT,
  bawa_kendaraan TEXT,
  status TEXT DEFAULT 'pending',
  tanggal_daftar TEXT,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL
);

CREATE TABLE otps (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL,
  pin TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (participant_id) REFERENCES participants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS registrations (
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

CREATE TABLE IF NOT EXISTS otps (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL,
  pin TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

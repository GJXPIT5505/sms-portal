export type ClassStatus = 'akan_datang' | 'berlangsung' | 'selesai';
export type MaterialType = 'pdf' | 'slide' | 'video' | 'link';
export type CertificateStatus = 'belum' | 'sudah';

export interface ClassItem {
  id: string;
  nama_kelas: string;
  tagline: string;
  deskripsi_singkat: string;
  warna_tema: string;
  urutan: number;
  trainer_utama: string;
}

export interface BatchItem {
  id: string;
  class_id: string;
  nama_batch: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  lokasi: string;
  status: ClassStatus;
  url_template_sertifikat?: string | null;
  template_positions?: string | null; // JSON string of ElementPositions
}

export interface MaterialItem {
  id: string;
  class_id: string;
  batch_id: string | null; // null = berlaku semua batch
  judul: string;
  deskripsi: string;
  tipe: MaterialType;
  url_file: string;
  hari_ke: number; // 1, 2, 3, atau 4 (konsep 7-Eleven: 07.00 - 23.00)
  urutan_sesi: number;
}

export interface ParticipantItem {
  id: string;
  nama: string;
  email?: string;
  no_wa?: string;
  nomor_wa?: string;
  asal_yayasan_sekolah?: string;
  batch_id: string;
  token_pribadi: string;
  token_unlock_kelas_lain?: string[];
  status_sertifikat: 'sudah' | 'belum';
  url_sertifikat: string | null;
  nomor_sertifikat: string | null;
}

export interface FeedbackItem {
  id: string;
  participant_id: string | null;
  class_id: string;
  batch_id: string;
  rating: number; // 1-5
  pesan: string;
  tanggal: string;
}

export type PhaseKey = 'H-30' | 'H-14' | 'H-7' | 'H-1' | 'Hari-H' | 'Pasca-Acara';

export type TaskStatus = 'belum' | 'proses' | 'selesai';

export interface SopItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  items: string[];
}

export interface ChecklistItem {
  id: string;
  fase: PhaseKey;
  nama_tugas: string;
  pic: string;
  status: TaskStatus;
  catatan: string;
}

// Modul Keuangan (RAB)
export type FinanceEventStatus = 'rencana' | 'berjalan' | 'selesai';

export interface FinanceEvent {
  id: string;
  nama_acara: string;
  class_id?: string | null;
  batch_id?: string | null;
  tanggal_mulai: string;
  tanggal_selesai: string;
  status: FinanceEventStatus;
  // Field tambahan LPJ (Fase LPJ Otomatis)
  lokasi_kegiatan?: string;
  penyelenggara?: string;
  penyusun_laporan?: string;
  tujuan_kegiatan?: string[];
  latar_belakang?: string;
  sasaran_peserta?: string;
  tanggal_pembuatan_lpj?: string;
}

export interface AdminItem {
  id: string;
  username: string;
  password?: string;
  role?: string;
}

export type PriorityLevel = 'tinggi' | 'sedang' | 'rendah';

export type EvaluationCategory =
  | 'Perencanaan & Persiapan'
  | 'Administrasi & Keuangan'
  | 'Itinerary/Jadwal'
  | 'Peserta & Komunikasi'
  | 'Konten/Materi'
  | 'Dokumentasi'
  | 'Operasional';

export interface EvaluationPoint {
  id: string;
  finance_event_id: string;
  kategori: EvaluationCategory;
  temuan: string;
  prioritas: PriorityLevel;
}

export interface ActionItem {
  id: string;
  finance_event_id: string;
  evaluation_point_id?: string | null;
  aksi: string;
  pic_usulan: string;
  target_waktu: string;
  prioritas: PriorityLevel;
}

export interface TeamMember {
  id: string;
  nama: string;
  peran: string;
}

export interface AgendaItem {
  id: string;
  hari_ke: number;
  tanggal: string;
  agenda: string;
}

export type IncomePaymentMethod = 'TF' | 'Cash' | 'Lainnya';

export interface IncomeItem {
  id: string;
  finance_event_id: string;
  no_urut: number;
  jenis: string;
  nama: string;
  qty: number;
  harga_satuan: number;
  jumlah: number;
  metode: IncomePaymentMethod;
  keterangan: string;
  link_bukti?: string;
}

export interface ExpenseItem {
  id: string;
  finance_event_id: string;
  no_urut: number;
  kategori: string;
  nama_item: string;
  qty: number;
  harga_satuan: number;
  jumlah: number;
  keterangan: string;
  link_bukti?: string;
}

export type RegistrationStatus = 'pending' | 'approved' | 'rejected';

export interface RegistrationItem {
  id: string;
  batch_id: string;
  email: string;
  nama_lengkap: string;
  nama_panggilan: string;
  nomor_wa: string;
  jenis_kelamin: string;
  punya_yayasan: string;
  nama_lembaga: string;
  alamat_lembaga: string;
  provinsi: string;
  kota_kabupaten: string;
  program_pendidikan: string;
  tahun_berdiri: string;
  posisi_jabatan: string;
  harapan_training: string;
  sumber_info: string;
  bawa_kendaraan: string;
  status: RegistrationStatus;
  tanggal_daftar: string;
}

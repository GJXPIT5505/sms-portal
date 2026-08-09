import fs from 'fs';
import {
  mockClasses,
  mockBatches,
  mockMaterials,
  mockParticipants,
  mockFeedbacks,
  mockFinanceEvents,
  mockEvaluationPoints,
  mockActionItems,
  mockIncomeItems,
  mockExpenseItems
} from '../src/data/mockData.ts';

let sql = '';

const escapeStr = (str: string | null | undefined) => {
  if (str === null || str === undefined) return 'NULL';
  return `'${str.replace(/'/g, "''")}'`;
};

const escapeNum = (num: number | null | undefined) => {
  if (num === null || num === undefined) return 'NULL';
  return num;
};

const escapeJson = (obj: any) => {
  if (obj === null || obj === undefined) return 'NULL';
  return `'${JSON.stringify(obj).replace(/'/g, "''")}'`;
};

// Classes
mockClasses.forEach(c => {
  sql += `INSERT INTO classes (id, nama_kelas, tagline, deskripsi_singkat, warna_tema, urutan, trainer_utama) VALUES (${escapeStr(c.id)}, ${escapeStr(c.nama_kelas)}, ${escapeStr(c.tagline)}, ${escapeStr(c.deskripsi_singkat)}, ${escapeStr(c.warna_tema)}, ${escapeNum(c.urutan)}, ${escapeStr(c.trainer_utama)});\n`;
});

// Batches
mockBatches.forEach(b => {
  sql += `INSERT INTO batches (id, class_id, nama_batch, tanggal_mulai, tanggal_selesai, lokasi, status) VALUES (${escapeStr(b.id)}, ${escapeStr(b.class_id)}, ${escapeStr(b.nama_batch)}, ${escapeStr(b.tanggal_mulai)}, ${escapeStr(b.tanggal_selesai)}, ${escapeStr(b.lokasi)}, ${escapeStr(b.status)});\n`;
});

// Materials
mockMaterials.forEach(m => {
  sql += `INSERT INTO materials (id, class_id, batch_id, judul, deskripsi, tipe, url_file, hari_ke, urutan_sesi) VALUES (${escapeStr(m.id)}, ${escapeStr(m.class_id)}, ${escapeStr(m.batch_id)}, ${escapeStr(m.judul)}, ${escapeStr(m.deskripsi)}, ${escapeStr(m.tipe)}, ${escapeStr(m.url_file)}, ${escapeNum(m.hari_ke)}, ${escapeNum(m.urutan_sesi)});\n`;
});

// Participants
mockParticipants.forEach(p => {
  sql += `INSERT INTO participants (id, nama, no_wa, nomor_wa, asal_yayasan_sekolah, batch_id, token_pribadi, token_unlock_kelas_lain, status_sertifikat, url_sertifikat, nomor_sertifikat) VALUES (${escapeStr(p.id)}, ${escapeStr(p.nama)}, ${escapeStr(p.no_wa)}, ${escapeStr(p.nomor_wa)}, ${escapeStr(p.asal_yayasan_sekolah)}, ${escapeStr(p.batch_id)}, ${escapeStr(p.token_pribadi)}, ${escapeJson(p.token_unlock_kelas_lain)}, ${escapeStr(p.status_sertifikat)}, ${escapeStr(p.url_sertifikat)}, ${escapeStr(p.nomor_sertifikat)});\n`;
});

// Feedbacks
mockFeedbacks.forEach(f => {
  sql += `INSERT INTO feedbacks (id, participant_id, class_id, batch_id, rating, pesan, tanggal) VALUES (${escapeStr(f.id)}, ${escapeStr(f.participant_id)}, ${escapeStr(f.class_id)}, ${escapeStr(f.batch_id)}, ${escapeNum(f.rating)}, ${escapeStr(f.pesan)}, ${escapeStr(f.tanggal)});\n`;
});

// Finance Events
mockFinanceEvents.forEach(fe => {
  sql += `INSERT INTO finance_events (id, nama_acara, class_id, batch_id, tanggal_mulai, tanggal_selesai, status, lokasi_kegiatan, penyelenggara, penyusun_laporan, tujuan_kegiatan, latar_belakang, sasaran_peserta) VALUES (${escapeStr(fe.id)}, ${escapeStr(fe.nama_acara)}, ${escapeStr(fe.class_id)}, ${escapeStr(fe.batch_id)}, ${escapeStr(fe.tanggal_mulai)}, ${escapeStr(fe.tanggal_selesai)}, ${escapeStr(fe.status)}, ${escapeStr(fe.lokasi_kegiatan)}, ${escapeStr(fe.penyelenggara)}, ${escapeStr(fe.penyusun_laporan)}, ${escapeJson(fe.tujuan_kegiatan)}, ${escapeStr(fe.latar_belakang)}, ${escapeStr(fe.sasaran_peserta)});\n`;
});

// Income Items
mockIncomeItems.forEach(i => {
  sql += `INSERT INTO income_items (id, finance_event_id, no_urut, jenis, nama, qty, harga_satuan, jumlah, metode, keterangan, link_bukti) VALUES (${escapeStr(i.id)}, ${escapeStr(i.finance_event_id)}, ${escapeNum(i.no_urut)}, ${escapeStr(i.jenis)}, ${escapeStr(i.nama)}, ${escapeNum(i.qty)}, ${escapeNum(i.harga_satuan)}, ${escapeNum(i.jumlah)}, ${escapeStr(i.metode)}, ${escapeStr(i.keterangan)}, ${escapeStr(i.link_bukti)});\n`;
});

// Expense Items
mockExpenseItems.forEach(e => {
  sql += `INSERT INTO expense_items (id, finance_event_id, no_urut, kategori, nama_item, qty, harga_satuan, jumlah, keterangan, link_bukti) VALUES (${escapeStr(e.id)}, ${escapeStr(e.finance_event_id)}, ${escapeNum(e.no_urut)}, ${escapeStr(e.kategori)}, ${escapeStr(e.nama_item)}, ${escapeNum(e.qty)}, ${escapeNum(e.harga_satuan)}, ${escapeNum(e.jumlah)}, ${escapeStr(e.keterangan)}, ${escapeStr(e.link_bukti)});\n`;
});

// Evaluation Points
mockEvaluationPoints.forEach(ep => {
  sql += `INSERT INTO evaluation_points (id, finance_event_id, kategori, temuan, prioritas) VALUES (${escapeStr(ep.id)}, ${escapeStr(ep.finance_event_id)}, ${escapeStr(ep.kategori)}, ${escapeStr(ep.temuan)}, ${escapeStr(ep.prioritas)});\n`;
});

// Action Items
mockActionItems.forEach(ai => {
  sql += `INSERT INTO action_items (id, finance_event_id, evaluation_point_id, aksi, pic_usulan, target_waktu, prioritas) VALUES (${escapeStr(ai.id)}, ${escapeStr(ai.finance_event_id)}, ${escapeStr(ai.evaluation_point_id)}, ${escapeStr(ai.aksi)}, ${escapeStr(ai.pic_usulan)}, ${escapeStr(ai.target_waktu)}, ${escapeStr(ai.prioritas)});\n`;
});

fs.writeFileSync('seed.sql', sql);
console.log('seed.sql generated successfully!');

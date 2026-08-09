import React, { useState } from 'react';
import { ClassItem, BatchItem, ParticipantItem } from '../../types';
import {
  Users,
  Calendar,
  Plus,
  FileSpreadsheet,
  Search,
  KeyRound,
  Award,
  MapPin,
  Building,
  Phone,
  CheckCircle2,
  Clock,
  Trash2,
  Edit,
  X,
  Save,
  Info,
  Sparkles,
} from 'lucide-react';

interface KelolaPesertaBatchProps {
  classes: ClassItem[];
  batches: BatchItem[];
  participants: ParticipantItem[];
  onAddBatch: (newBatch: BatchItem) => void;
  onAddParticipant: (newParticipant: ParticipantItem) => void;
  onDeleteParticipant: (participantId: string) => void;
}

export const KelolaPesertaBatch: React.FC<KelolaPesertaBatchProps> = ({
  classes,
  batches,
  participants,
  onAddBatch,
  onAddParticipant,
  onDeleteParticipant,
}) => {
  const [activeTab, setActiveTab] = useState<'peserta' | 'batch'>('peserta');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>('');

  // Add Batch Modal State
  const [isAddBatchOpen, setIsAddBatchOpen] = useState<boolean>(false);
  const [namaBatch, setNamaBatch] = useState<string>('');
  const [classIdBatch, setClassIdBatch] = useState<string>(classes[0]?.id || 'sms-manajemen');
  const [tanggalMulai, setTanggalMulai] = useState<string>('');
  const [tanggalSelesai, setTanggalSelesai] = useState<string>('');
  const [lokasi, setLokasi] = useState<string>('IDN Slipi Jakarta');
  const [statusBatch, setStatusBatch] = useState<BatchItem['status']>('akan_datang');

  // Add Participant Modal State
  const [isAddParticipantOpen, setIsAddParticipantOpen] = useState<boolean>(false);
  const [namaPeserta, setNamaPeserta] = useState<string>('');
  const [asalYayasan, setAsalYayasan] = useState<string>('');
  const [nomorWa, setNomorWa] = useState<string>('');
  const [batchIdPeserta, setBatchIdPeserta] = useState<string>(batches[0]?.id || '');
  const [statusSertifikat, setStatusSertifikat] = useState<'sudah' | 'belum'>('belum');

  // Import Modal State (Placeholder)
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);

  // Helper to generate random SMS Token format (SMS-XXXX-XXXX)
  const generateRandomToken = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code1 = '';
    let code2 = '';
    for (let i = 0; i < 3; i++) {
      code1 += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    for (let i = 0; i < 4; i++) {
      code2 += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `SMS-${code1}-${code2}`;
  };

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaBatch.trim()) return;

    const newB: BatchItem = {
      id: `batch-${Date.now()}`,
      class_id: classIdBatch,
      nama_batch: namaBatch.trim(),
      tanggal_mulai: tanggalMulai || '2026-09-01',
      tanggal_selesai: tanggalSelesai || '2026-09-04',
      lokasi: lokasi.trim(),
      status: statusBatch,
    };

    onAddBatch(newB);
    setNamaBatch('');
    setIsAddBatchOpen(false);
  };

  const handleCreateParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPeserta.trim()) return;

    const newToken = generateRandomToken();

    const newP: ParticipantItem = {
      id: `part-${Date.now()}`,
      nama: namaPeserta.trim(),
      no_wa: nomorWa.trim() || '081234567890',
      nomor_wa: nomorWa.trim() || '081234567890',
      asal_yayasan_sekolah: asalYayasan.trim() || 'Yayasan Pendidikan',
      batch_id: batchIdPeserta,
      token_pribadi: newToken,
      token_unlock_kelas_lain: [],
      status_sertifikat: statusSertifikat,
      url_sertifikat: statusSertifikat === 'sudah' ? 'https://example.com/sertifikat.pdf' : null,
      nomor_sertifikat: statusSertifikat === 'sudah' ? `CERT/SMS/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}` : null,
    };

    onAddParticipant(newP);
    setNamaPeserta('');
    setAsalYayasan('');
    setNomorWa('');
    setIsAddParticipantOpen(false);
  };

  // Filtered Participants
  const filteredParticipants = participants.filter((p) => {
    const matchSearch =
      p.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.asal_yayasan_sekolah.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.token_pribadi.toLowerCase().includes(searchQuery.toLowerCase());
    const matchBatch = !selectedBatchFilter || p.batch_id === selectedBatchFilter;
    return matchSearch && matchBatch;
  });

  return (
    <div className="space-y-8">
      {/* Title & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-amber-400" />
            <span>Kelola Peserta & Batch Pelatihan</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manajemen pendaftaran peserta, token akses pribadi, serta jadwal batch pelatihan.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl">
          <button
            onClick={() => setActiveTab('peserta')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'peserta'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Daftar Peserta ({participants.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('batch')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'batch'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Daftar Batch ({batches.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: KELOLA PESERTA */}
      {activeTab === 'peserta' && (
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
          {/* Action Header & Buttons */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama / yayasan / token..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Filter Batch */}
              <select
                value={selectedBatchFilter}
                onChange={(e) => setSelectedBatchFilter(e.target.value)}
                className="w-full sm:w-56 p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
              >
                <option value="">Semua Batch</option>
                {batches.map((b) => {
                  const parentClass = classes.find((c) => c.id === b.class_id);
                  return (
                    <option key={b.id} value={b.id}>
                      {parentClass?.nama_kelas} - {b.nama_batch}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Buttons: Add Manual & Import Excel */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold border border-emerald-500/30 rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Import dari Excel / CSV</span>
              </button>

              <button
                onClick={() => setIsAddParticipantOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Peserta Manual</span>
              </button>
            </div>
          </div>

          {/* Table of Participants */}
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Nama Peserta & Instansi</th>
                  <th className="p-3.5">Nomor WA</th>
                  <th className="p-3.5">Batch Pelatihan</th>
                  <th className="p-3.5">Token Pribadi</th>
                  <th className="p-3.5">Status Sertifikat</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                {filteredParticipants.length > 0 ? (
                  filteredParticipants.map((p) => {
                    const batch = batches.find((b) => b.id === p.batch_id);
                    const parentClass = classes.find((c) => c.id === batch?.class_id);

                    return (
                      <tr key={p.id} className="hover:bg-slate-900/80 transition-colors">
                        <td className="p-3.5">
                          <div className="font-bold text-white text-sm">{p.nama}</div>
                          <div className="text-[11px] text-amber-300/90 flex items-center gap-1 mt-0.5">
                            <Building className="w-3 h-3 shrink-0" />
                            <span>{p.asal_yayasan_sekolah}</span>
                          </div>
                        </td>

                        <td className="p-3.5 whitespace-nowrap font-mono text-slate-300">
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{p.no_wa || p.nomor_wa}</span>
                          </div>
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          {batch ? (
                            <div>
                              <div className="font-bold text-slate-200">{parentClass?.nama_kelas}</div>
                              <div className="text-[11px] text-amber-400 font-mono">{batch.nama_batch} ({batch.lokasi})</div>
                            </div>
                          ) : (
                            <span className="text-slate-500 italic">-</span>
                          )}
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          <span className="font-mono font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/30 flex items-center gap-1.5 w-fit">
                            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                            <span>{p.token_pribadi}</span>
                          </span>
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          {p.status_sertifikat === 'sudah' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Sudah Terbit</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Belum Terbit</span>
                            </span>
                          )}
                        </td>

                        <td className="p-3.5 whitespace-nowrap text-right">
                          <button
                            onClick={() => {
                              if (confirm(`Hapus peserta "${p.nama}"?`)) {
                                onDeleteParticipant(p.id);
                              }
                            }}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer border border-red-500/20"
                            title="Hapus Peserta"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 text-xs">
                      Tidak ada data peserta ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: KELOLA BATCH */}
      {activeTab === 'batch' && (
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-lg font-extrabold text-white">Daftar Batch Pelatihan SMS IDN</h3>
              <p className="text-xs text-slate-400">Jadwal pelaksanaan batch untuk seluruh 4 kelas pelatihan.</p>
            </div>

            <button
              onClick={() => setIsAddBatchOpen(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Buka Batch Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {batches.map((b) => {
              const parentClass = classes.find((c) => c.id === b.class_id);
              const participantCount = participants.filter((p) => p.batch_id === b.id).length;

              return (
                <div
                  key={b.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-amber-500/40 transition-all shadow-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {parentClass?.nama_kelas}
                      </span>
                      <h4 className="text-base font-black text-white mt-1">{b.nama_batch}</h4>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        b.status === 'berlangsung'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : b.status === 'akan_datang'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {b.status === 'berlangsung' ? 'Berlangsung' : b.status === 'akan_datang' ? 'Akan Datang' : 'Selesai'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-900">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{b.tanggal_mulai} s.d {b.tanggal_selesai}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Lokasi: {b.lokasi}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Terdaftar: <strong className="text-white font-mono">{participantCount} Peserta</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: Tambah Participant Manual */}
      {isAddParticipantOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-400" />
                <span>Tambah Peserta Manual</span>
              </h3>
              <button
                onClick={() => setIsAddParticipantOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateParticipant} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nama Lengkap Peserta *</label>
                <input
                  type="text"
                  required
                  value={namaPeserta}
                  onChange={(e) => setNamaPeserta(e.target.value)}
                  placeholder="Misal: Ust. Ahmad Fauzi, S.Pd."
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Asal Yayasan / Sekolah *</label>
                <input
                  type="text"
                  required
                  value={asalYayasan}
                  onChange={(e) => setAsalYayasan(e.target.value)}
                  placeholder="Misal: Yayasan Bina Insani Jakarta"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nomor WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={nomorWa}
                  onChange={(e) => setNomorWa(e.target.value)}
                  placeholder="081234567890"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Pilih Batch Pelatihan *</label>
                <select
                  value={batchIdPeserta}
                  onChange={(e) => setBatchIdPeserta(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  {batches.map((b) => {
                    const parentClass = classes.find((c) => c.id === b.class_id);
                    return (
                      <option key={b.id} value={b.id}>
                        {parentClass?.nama_kelas} - {b.nama_batch} ({b.lokasi})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Status Sertifikat</label>
                <select
                  value={statusSertifikat}
                  onChange={(e) => setStatusSertifikat(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="belum">Belum Terbit (Dalam Pelatihan)</option>
                  <option value="sudah">Sudah Terbit (Siap Download)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-amber-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Token pribadi akan di-generate otomatis dengan format <strong>SMS-XXXX-XXXX</strong></span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddParticipantOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold cursor-pointer shadow-md"
                >
                  Simpan Peserta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Tambah Batch Baru */}
      {isAddBatchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-400" />
                <span>Buka Batch Pelatihan Baru</span>
              </h3>
              <button
                onClick={() => setIsAddBatchOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Pilih Kelas SMS *</label>
                <select
                  value={classIdBatch}
                  onChange={(e) => setClassIdBatch(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.nama_kelas} ({cls.tagline})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nama Batch *</label>
                <input
                  type="text"
                  required
                  value={namaBatch}
                  onChange={(e) => setNamaBatch(e.target.value)}
                  placeholder="Misal: Batch 21 Jakarta"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tanggal Selesai</label>
                  <input
                    type="date"
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Lokasi Pelatihan</label>
                <input
                  type="text"
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  placeholder="IDN Slipi / IDN Jonggol / IDN Solo"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Status Batch</label>
                <select
                  value={statusBatch}
                  onChange={(e) => setStatusBatch(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="akan_datang">Akan Datang</option>
                  <option value="berlangsung">Sedang Berlangsung</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddBatchOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold cursor-pointer shadow-md"
                >
                  Simpan Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Import Excel / CSV Placeholder */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl animate-fade-in text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
              <FileSpreadsheet className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Import Data Peserta dari Excel / CSV</h3>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
                Fitur import dari Excel/CSV akan tersambung ke backend pada versi mendatang.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 text-left space-y-1">
              <div className="font-bold text-amber-300">Skema kolom file Excel yang disiapkan:</div>
              <div>- nama_peserta, asal_yayasan, nomor_wa, batch_id</div>
            </div>

            <button
              onClick={() => setIsImportModalOpen(false)}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md"
            >
              Tutup Modal
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

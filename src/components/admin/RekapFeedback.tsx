import React, { useState } from 'react';
import { FeedbackItem, ClassItem, BatchItem, ParticipantItem } from '../../types';
import {
  MessageSquare,
  Star,
  Search,
  Filter,
  Download,
  ArrowUpDown,
  TrendingUp,
  AlertTriangle,
  Building,
  User,
  Layers,
  Calendar,
  CheckCircle2,
  Smile,
  Frown,
  Trash2,
} from 'lucide-react';

interface RekapFeedbackProps {
  feedbacks: FeedbackItem[];
  classes: ClassItem[];
  batches?: BatchItem[];
  participants: ParticipantItem[];
  onDeleteFeedback?: (id: string) => void;
}

export const RekapFeedback: React.FC<RekapFeedbackProps> = ({
  feedbacks,
  classes,
  batches = [],
  participants,
  onDeleteFeedback,
}) => {
  // 1. Filter States
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'lowest' | 'highest' | 'newest' | 'oldest'>('lowest');

  // Filter available batches based on selected class
  const availableBatches = selectedClassId
    ? batches.filter((b) => b.class_id === selectedClassId)
    : batches;

  // 2. Filter & Sort Logic
  const filteredFeedbacks = feedbacks.filter((fb) => {
    // Class filter
    if (selectedClassId && fb.class_id !== selectedClassId) {
      return false;
    }
    // Batch filter
    if (selectedBatchId && fb.batch_id !== selectedBatchId) {
      return false;
    }
    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const fbParticipant = fb.participant_id
        ? participants.find((p) => p.id === fb.participant_id)
        : null;
      const matchPesan = fb.pesan.toLowerCase().includes(q);
      const matchNama = fbParticipant ? fbParticipant.nama.toLowerCase().includes(q) : false;
      const matchYayasan = fbParticipant
        ? fbParticipant.asal_yayasan_sekolah.toLowerCase().includes(q)
        : false;

      if (!matchPesan && !matchNama && !matchYayasan) {
        return false;
      }
    }
    return true;
  });

  // Sort feedbacks based on selected sorting
  const sortedFeedbacks = [...filteredFeedbacks].sort((a, b) => {
    if (sortBy === 'lowest') {
      return a.rating - b.rating; // 1 -> 5 (Rating terendah dulu)
    }
    if (sortBy === 'highest') {
      return b.rating - a.rating; // 5 -> 1
    }
    if (sortBy === 'newest') {
      return new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime();
    }
    if (sortBy === 'oldest') {
      return new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime();
    }
    return 0;
  });

  // 3. Stats Calculations
  const totalCount = filteredFeedbacks.length;
  const avgRatingOverall = totalCount
    ? (filteredFeedbacks.reduce((sum, f) => sum + f.rating, 0) / totalCount).toFixed(1)
    : '0.0';

  // Count critical feedback (rating <= 3)
  const criticalCount = filteredFeedbacks.filter((f) => f.rating <= 3).length;

  // Per-class rating breakdown calculation
  const classRatingSummaries = classes.map((c) => {
    const classFbs = feedbacks.filter((f) => f.class_id === c.id);
    const count = classFbs.length;
    const avg = count
      ? (classFbs.reduce((acc, f) => acc + f.rating, 0) / count).toFixed(1)
      : '0.0';
    return {
      classItem: c,
      count,
      avg,
    };
  });

  // 4. Export CSV Handler (Requirement 4)
  const handleExportCSV = () => {
    if (sortedFeedbacks.length === 0) {
      alert('Tidak ada data feedback untuk di-export.');
      return;
    }

    const headers = ['ID', 'Tanggal', 'Kelas', 'Batch', 'Peserta', 'Yayasan', 'Rating', 'Pesan'];
    const rows = sortedFeedbacks.map((fb) => {
      const cls = classes.find((c) => c.id === fb.class_id)?.nama_kelas || '-';
      const btc = batches.find((b) => b.id === fb.batch_id)?.nama_batch || '-';
      const prt = participants.find((p) => p.id === fb.participant_id);
      
      return [
        fb.id,
        fb.tanggal,
        `"${cls}"`,
        `"${btc}"`,
        `"${prt?.nama || 'Anonim'}"`,
        `"${prt?.asal_yayasan_sekolah || '-'}"`,
        fb.rating.toString(),
        `"${fb.pesan.replace(/"/g, '""')}"`
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `rekap_feedback_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
            <MessageSquare className="w-7 h-7 text-amber-400" />
            <span>Rekap Evaluasi & Feedback Peserta</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Laporan masukan, kritik, dan rating peserta terhadap materi dan penyelenggaraan kelas SMS.
          </p>
        </div>

        {/* Export CSV Button (Requirement 4) */}
        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export ke CSV</span>
        </button>
      </div>

      {/* VISUAL SUMMARY STATS CARDS (Requirement 2) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Feedback */}
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Feedback Masuk
            </span>
            <MessageSquare className="w-5 h-5 text-amber-400/60" />
          </div>
          <div className="text-3xl font-black text-amber-400 font-mono">
            {totalCount} <span className="text-xs font-sans text-slate-400 font-normal">Respon</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Dari {feedbacks.length} total tanggapan di seluruh kelas
          </div>
        </div>

        {/* Average Rating */}
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Rata-Rata Rating Kelas
            </span>
            <Star className="w-5 h-5 text-amber-400 fill-amber-400/40" />
          </div>
          <div className="text-3xl font-black text-amber-400 font-mono flex items-center gap-2">
            <span>{avgRatingOverall}</span>
            <div className="flex items-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.round(Number(avgRatingOverall))
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="text-[11px] text-slate-400">
            {selectedClassId ? 'Skor rata-rata kelas terpilih' : 'Skor rata-rata gabungan'}
          </div>
        </div>

        {/* Critical Feedback Count */}
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Kritik & Perbaikan (Rating ≤ 3)
            </span>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-3xl font-black text-amber-400 font-mono">
            {criticalCount}{' '}
            <span className="text-xs font-sans text-slate-400 font-normal">Perlu Perhatian</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Evaluasi penting untuk perbaikan materi & layanan
          </div>
        </div>
      </div>

      {/* RATA-RATA RATING PER KELAS VISUAL BREAKDOWN */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          <span>Rata-rata Rating Per Kelas Program SMS</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {classRatingSummaries.map((summary) => (
            <div
              key={summary.classItem.id}
              onClick={() => {
                setSelectedClassId(
                  selectedClassId === summary.classItem.id ? '' : summary.classItem.id
                );
                setSelectedBatchId('');
              }}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                selectedClassId === summary.classItem.id
                  ? 'bg-amber-950/40 border-amber-500 shadow-lg ring-1 ring-amber-500/50'
                  : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-white text-xs truncate max-w-[130px]">
                  {summary.classItem.nama_kelas}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  {summary.count} Respon
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-black text-amber-400 font-mono">
                    {summary.avg}
                  </span>
                  <div className="flex text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                  </div>
                </div>

                <span className="text-[10px] text-slate-400">
                  {summary.classItem.trainer_utama}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FILTER & SORT TOOLBAR (Requirements 1 & 5) */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          
          {/* Search Box */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kata masukan, nama peserta..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Filter Pilih Kelas (Requirement 1) */}
          <div className="md:col-span-3">
            <select
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value);
                setSelectedBatchId(''); // Reset batch when class changes
              }}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="">Semua Kelas SMS</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nama_kelas}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Pilih Batch (Requirement 1) */}
          <div className="md:col-span-3">
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="">Semua Batch (Opsional)</option>
              {availableBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nama_batch}
                </option>
              ))}
            </select>
          </div>

          {/* Sorting Dropdown (Requirement 5) */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-1.5">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-2.5 py-2.5 bg-slate-950 border border-amber-500/40 rounded-xl text-xs font-bold text-amber-300 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="lowest">Rating Terendah Dulu</option>
                <option value="highest">Rating Tertinggi Dulu</option>
                <option value="newest">Terbaru Dulu</option>
                <option value="oldest">Terlama Dulu</option>
              </select>
            </div>
          </div>
        </div>

        {/* LIST / TABEL FEEDBACK (Requirement 3) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs font-bold text-slate-400">
            <span>
              Menampilkan <strong className="text-white">{sortedFeedbacks.length}</strong> respon feedback
            </span>

            {(selectedClassId || selectedBatchId || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedClassId('');
                  setSelectedBatchId('');
                  setSearchQuery('');
                }}
                className="text-[11px] text-amber-400 hover:underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>

          {/* Feedback Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedFeedbacks.length > 0 ? (
              sortedFeedbacks.map((fb) => {
                const fbClass = classes.find((c) => c.id === fb.class_id);
                const fbBatch = batches.find((b) => b.id === fb.batch_id);
                const fbParticipant = fb.participant_id
                  ? participants.find((p) => p.id === fb.participant_id)
                  : null;

                const isAnonymous = !fbParticipant;
                const isLowRating = fb.rating <= 3;

                return (
                  <div
                    key={fb.id}
                    className={`p-4 rounded-xl bg-slate-950 border transition-all shadow-md space-y-3 ${
                      isLowRating
                        ? 'border-amber-500/50 bg-slate-950'
                        : 'border-slate-800 hover:border-amber-500/40'
                    }`}
                  >
                    {/* Header Participant Info & Rating Stars */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs shrink-0 border ${
                            isAnonymous
                              ? 'bg-slate-800 text-slate-400 border-slate-700'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          }`}
                        >
                          {isAnonymous ? (
                            <User className="w-4 h-4 text-slate-400" />
                          ) : (
                            fbParticipant.nama.charAt(0)
                          )}
                        </div>

                        <div>
                          <div className="font-bold text-white text-xs flex items-center gap-1.5">
                            <span>{isAnonymous ? 'Anonim' : fbParticipant.nama}</span>
                            {isAnonymous && (
                              <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded border border-slate-700 font-mono">
                                Rahasia
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {isAnonymous
                              ? 'Peserta SMS IDN'
                              : fbParticipant.asal_yayasan_sekolah}
                          </div>
                        </div>
                      </div>

                      {/* Rating Stars Display & Delete */}
                      <div className="flex flex-col items-end shrink-0 gap-1.5">
                        <div className="flex items-center justify-end w-full">
                          {onDeleteFeedback && (
                            <button
                              onClick={() => {
                                if (confirm('Apakah Anda yakin ingin menghapus feedback ini?')) {
                                  onDeleteFeedback(fb.id);
                                }
                              }}
                              className="text-slate-500 hover:text-red-400 transition-colors p-1"
                              title="Hapus Feedback"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col items-end">
                          <div className="flex items-center text-amber-400">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < fb.rating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-800'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] font-mono text-amber-400 mt-0.5">
                            {fb.rating} / 5
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pesan Kritik / Saran */}
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800/80 text-xs text-slate-200 italic leading-relaxed">
                      "{fb.pesan || 'Tidak ada catatan tertulis.'}"
                    </div>

                    {/* Footer Details: Tanggal, Kelas, Batch */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded font-medium">
                          {fbClass?.nama_kelas || 'Kelas SMS'}
                        </span>
                        {fbBatch && (
                          <span className="bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded">
                            {fbBatch.nama_batch}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-slate-400 font-mono">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>{fb.tanggal}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 p-12 text-center text-slate-500 text-xs bg-slate-950/60 rounded-xl border border-slate-800">
                Tidak ada feedback yang sesuai dengan kriteria filter.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

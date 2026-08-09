import React, { useState } from 'react';
import {
  ParticipantItem,
  ClassItem,
  BatchItem,
  MaterialItem,
  FeedbackItem,
} from '../types';
import {
  mockClasses,
  mockBatches,
  mockMaterials,
  mockFeedbacks,
} from '../data/mockData';
import { ClassCard } from './ClassCard';
import { MaterialCard } from './MaterialCard';
import { MaterialModal } from './MaterialModal';
import { FeedbackModal } from './FeedbackModal';
import { CertificateSection } from './CertificateSection';
import {
  User,
  GraduationCap,
  Calendar,
  MapPin,
  KeyRound,
  Award,
  BookOpen,
  Lock,
  Star,
  Send,
  CheckCircle,
  MessageSquare,
  Sparkles,
  Info,
  Clock,
  Layers,
  Heart,
  MessageCircle,
} from 'lucide-react';

interface DashboardProps {
  participant: ParticipantItem;
  unlockedClasses: string[];
  onOpenUnlockModal: (classId?: string) => void;
  classes?: ClassItem[];
  batches?: BatchItem[];
  materials?: MaterialItem[];
  feedbacks?: FeedbackItem[];
  onAddFeedback?: (fb: FeedbackItem) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  participant,
  unlockedClasses,
  onOpenUnlockModal,
  classes = mockClasses,
  batches = mockBatches,
  materials = mockMaterials,
  feedbacks = mockFeedbacks,
  onAddFeedback,
}) => {
  // Find primary batch & class for this participant
  const enrolledBatch = batches.find((b) => b.id === participant.batch_id);
  const enrolledClass = classes.find((c) => c.id === enrolledBatch?.class_id);

  // Active viewing class state (default to participant's enrolled class)
  const [selectedClassId, setSelectedClassId] = useState<string>(
    enrolledClass?.id || classes[0].id
  );

  // Main Dashboard Tab View State
  const [activeDashboardTab, setActiveDashboardTab] = useState<'materi' | 'sertifikat' | 'feedback'>('materi');

  // Day filter state (1, 2, 3, 4, or null for all days)
  const [activeDay, setActiveDay] = useState<number | null>(null);

  // Active Material for Preview Modal
  const [activeMaterialPreview, setActiveMaterialPreview] = useState<MaterialItem | null>(null);

  // Feedback Modal State
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState<boolean>(false);

  // Inline Feedback form state
  const [rating, setRating] = useState<number>(5);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [isAnon, setIsAnon] = useState<boolean>(false);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(feedbacks);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

  // Selected Class details
  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  // Check if selected class is accessible
  const isEnrolledInSelected = enrolledClass?.id === selectedClass.id;
  const isUnlockedSelected = unlockedClasses.includes(selectedClass.id);
  const isSelectedAccessible = isEnrolledInSelected || isUnlockedSelected;

  // Materials for selected class
  const classMaterials = materials.filter((m) => m.class_id === selectedClass.id);
  const filteredMaterials = activeDay
    ? classMaterials.filter((m) => m.hari_ke === activeDay)
    : classMaterials;

  // Group materials by Day / Session for structured display
  const materialsByDay: Record<number, MaterialItem[]> = {
    1: classMaterials.filter((m) => m.hari_ke === 1),
    2: classMaterials.filter((m) => m.hari_ke === 2),
    3: classMaterials.filter((m) => m.hari_ke === 3),
    4: classMaterials.filter((m) => m.hari_ke === 4),
  };

  // Submit Feedback Handler (Used by both Inline & Modal)
  const handleAddFeedback = (newFb: FeedbackItem) => {
    setFeedbackList((prev) => [newFb, ...prev]);
    if (onAddFeedback) {
      onAddFeedback(newFb);
    }
  };

  const handleInlineFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newFb: FeedbackItem = {
      id: `fb-user-${Date.now()}`,
      participant_id: isAnon ? null : participant.id,
      class_id: selectedClass.id,
      batch_id: participant.batch_id,
      rating,
      pesan: feedbackText.trim(),
      tanggal: new Date().toISOString().split('T')[0],
    };

    handleAddFeedback(newFb);
    setFeedbackText('');
    setFeedbackSubmitted(true);

    setTimeout(() => {
      setFeedbackSubmitted(false);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20 relative print:bg-white print:text-black print:p-0 print:m-0">
      {/* Top Banner: Participant Greeting & Batch Info */}
      <section className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-b border-amber-500/20 py-8 px-4 sm:px-6 lg:px-8 print:hidden">
        <div className="max-w-7xl mx-auto">
          <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              
              {/* Participant Greeting & Info */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
                    Dashboard Peserta SMS Portal
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Token: <strong className="text-amber-400">{participant.token_pribadi}</strong>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
                  <User className="w-7 h-7 text-amber-400 shrink-0" />
                  <span>Halo, {participant.nama}</span>
                </h1>

                <p className="text-sm font-semibold text-amber-200/90 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{participant.asal_yayasan_sekolah}</span>
                </p>

                {/* Batch details */}
                {enrolledBatch && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
                    <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-medium">
                      <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{enrolledClass?.nama_kelas} ({enrolledBatch.nama_batch})</span>
                    </span>

                    <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Lokasi: {enrolledBatch.lokasi}</span>
                    </span>

                    <span className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{enrolledBatch.tanggal_mulai} s.d {enrolledBatch.tanggal_selesai}</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Status Certificate & Unlock Count */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 shrink-0">
                <button
                  onClick={() => setActiveDashboardTab('sertifikat')}
                  className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 text-xs space-y-1.5 w-full sm:w-auto text-left transition-all cursor-pointer group"
                >
                  <div className="text-slate-400 font-medium flex items-center justify-between gap-4">
                    <span>Sertifikat Pelatihan:</span>
                    {participant.status_sertifikat === 'sudah' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold group-hover:underline">
                        <Award className="w-4 h-4 text-emerald-400" />
                        <span>Siap Diunduh</span>
                      </span>
                    ) : (
                      <span className="text-amber-400 font-bold group-hover:underline">Proses Pelatihan</span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Akses kelas terbuka: <strong className="text-amber-300">{1 + unlockedClasses.length} / 4 Kelas SMS</strong>
                  </div>
                </button>

                <button
                  onClick={() => onOpenUnlockModal()}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Unlock Kelas Lain</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 print:max-w-none print:w-full print:px-0 print:py-0 print:space-y-0 print:block">
        
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-900 border border-amber-500/30 rounded-2xl overflow-x-auto no-scrollbar shadow-lg print:hidden">
          <button
            onClick={() => setActiveDashboardTab('materi')}
            className={`flex-1 min-w-[150px] px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeDashboardTab === 'materi'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Materi & Modul Kelas</span>
          </button>

          <button
            onClick={() => setActiveDashboardTab('sertifikat')}
            className={`flex-1 min-w-[150px] px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeDashboardTab === 'sertifikat'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Sertifikat Saya</span>
            {participant.status_sertifikat === 'sudah' && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveDashboardTab('feedback')}
            className={`flex-1 min-w-[150px] px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeDashboardTab === 'feedback'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Evaluasi & Feedback</span>
          </button>
        </div>

        {/* Tab Content: Sertifikat Saya */}
        {activeDashboardTab === 'sertifikat' && (
          <div className="animate-fade-in">
            <CertificateSection
              participant={participant}
              enrolledClass={enrolledClass || null}
              enrolledBatch={enrolledBatch || null}
            />
          </div>
        )}

        {/* Tab Content: Materi & Modul Kelas */}
        {(activeDashboardTab === 'materi' || activeDashboardTab === 'feedback') && (
          <div className="space-y-10">
            {/* SECTION 1: 4 SMS Classes (Enrolled Unlocked vs 3 Locked Classes) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-400" />
                <span>Katalog Kelas Training SMS</span>
              </h2>
              <p className="text-xs text-slate-400">
                Kelas yang Anda ikuti langsung terbuka. Kelas lainnya tampil dengan status terkunci sampai di-unlock dengan token.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mockClasses.map((cls) => {
              const isEnrolled = enrolledClass?.id === cls.id;
              const isUnlocked = unlockedClasses.includes(cls.id);
              const isSelected = selectedClass.id === cls.id;

              return (
                <ClassCard
                  key={cls.id}
                  cls={cls}
                  isEnrolled={isEnrolled}
                  isUnlocked={isUnlocked}
                  isSelected={isSelected}
                  onSelectClass={(id) => setSelectedClassId(id)}
                  onOpenUnlockModal={(classId) => onOpenUnlockModal(classId)}
                />
              );
            })}
          </div>
        </section>

        {/* SECTION 2: Material Details (Grouped by Day & Session) */}
        <section className="space-y-6">
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Detail & Modul Pembelajaran
                  </span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded border border-amber-500/30">
                    Konsep 7-Eleven (07.00 - 23.00 WIB)
                  </span>
                </div>
                <h3 className="text-2xl font-black text-white mt-1">
                  {selectedClass.nama_kelas}
                </h3>
                <p className="text-xs text-amber-200/90 font-medium mt-0.5">
                  {selectedClass.tagline}
                </p>
              </div>

              {/* Action Buttons: Feedback Button & Unlock */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setIsFeedbackModalOpen(true)}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Kasih Masukan untuk Kelas Ini</span>
                </button>

                {!isSelectedAccessible && (
                  <button
                    onClick={() => onOpenUnlockModal(selectedClass.id)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold border border-amber-500/30 rounded-xl text-xs transition-colors shrink-0 cursor-pointer flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Unlock Sekarang</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Hari Ke-1 s/d Hari Ke-4 */}
            <div className="pt-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-xs font-bold text-slate-400 mr-2 shrink-0">Filter Sesi Hari:</span>
              
              <button
                onClick={() => setActiveDay(null)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeDay === null
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                Semua Hari (Hari 1-4)
              </button>

              {[1, 2, 3, 4].map((day) => (
                <button
                  key={day}
                  onClick={() => setActiveDay(day)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeDay === day
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  Hari Ke-{day}
                </button>
              ))}
            </div>
          </div>

          {/* Grouped Materials Section */}
          <div className="space-y-6">
            {isSelectedAccessible ? (
              activeDay !== null ? (
                // Single Day Filter
                <div className="space-y-3">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span>Materi Hari Ke-{activeDay}</span>
                  </div>

                  {filteredMaterials.length > 0 ? (
                    filteredMaterials.map((material) => (
                      <MaterialCard
                        key={material.id}
                        material={material}
                        isUnlocked={true}
                        onOpenUnlockModal={() => onOpenUnlockModal(selectedClass.id)}
                        onOpenMaterialModal={(m) => setActiveMaterialPreview(m)}
                      />
                    ))
                  ) : (
                    <div className="p-8 text-center bg-slate-900/40 border border-slate-800 rounded-2xl text-slate-400 text-xs">
                      Belum ada materi untuk Hari Ke-{activeDay}.
                    </div>
                  )}
                </div>
              ) : (
                // Grouped by Days 1 to 4
                [1, 2, 3, 4].map((dayNum) => {
                  const dayMaterials = materialsByDay[dayNum] || [];
                  if (dayMaterials.length === 0) return null;

                  return (
                    <div key={dayNum} className="space-y-3">
                      <div className="flex items-center gap-2 pb-1 border-b border-slate-800">
                        <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center justify-center border border-amber-500/30">
                          {dayNum}
                        </span>
                        <h4 className="text-sm font-bold text-white">
                          Hari Ke-{dayNum} — Pelatihan SMS (07.00 - 23.00 WIB)
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {dayMaterials.map((material) => (
                          <MaterialCard
                            key={material.id}
                            material={material}
                            isUnlocked={true}
                            onOpenUnlockModal={() => onOpenUnlockModal(selectedClass.id)}
                            onOpenMaterialModal={(m) => setActiveMaterialPreview(m)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              // Class is Locked Preview Mode
              <div className="p-8 bg-slate-900/60 border border-slate-800 rounded-2xl text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                  <Lock className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white">Materi {selectedClass.nama_kelas} Terkunci</h4>
                  <p className="text-xs text-slate-400 max-w-lg mx-auto">
                    Peserta hanya dapat mengakses materi kelas yang diikuti secara resmi. Untuk membuka materi {selectedClass.nama_kelas}, silakan gunakan token unlock peserta atau daftarkan diri Anda.
                  </p>
                </div>
                <button
                  onClick={() => onOpenUnlockModal(selectedClass.id)}
                  className="px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 cursor-pointer inline-flex items-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Unlock Akses Kelas {selectedClass.nama_kelas}</span>
                </button>
              </div>
            )}
          </div>

          {/* Bottom Trigger CTA for Feedback */}
          <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Punya Masukan atau Saran untuk Kelas {selectedClass.nama_kelas}?</h4>
                <p className="text-xs text-slate-400">
                  Kritik dan masukan Anda dapat dikirim kapan saja untuk membantu pengembangan pelatihan SMS IDN.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsFeedbackModalOpen(true)}
              className="shrink-0 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20 cursor-pointer flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kasih Masukan untuk Kelas Ini</span>
            </button>
          </div>
        </section>

        {/* SECTION 3: Feedback & Evaluation Form & List */}
        <section className="bg-slate-900/80 border border-amber-500/20 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-400" />
              <span>Form Evaluasi & Feedback {selectedClass.nama_kelas}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Form ini terbuka sepanjang waktu bagi peserta untuk membagikan masukan, kritik, maupun apresiasi.
            </p>
          </div>

          {feedbackSubmitted && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fade-in">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Terima kasih! Feedback Anda untuk kelas {selectedClass.nama_kelas} telah berhasil tersimpan.</span>
            </div>
          )}

          <form onSubmit={handleInlineFeedbackSubmit} className="space-y-4 bg-slate-950/60 p-5 rounded-xl border border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-amber-200 mb-2">
                Rating Penyelenggaraan Kelas {selectedClass.nama_kelas} (1 - 5 Bintang)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-amber-300">{rating} / 5</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-200 mb-1.5">
                Kritik & Saran untuk {selectedClass.nama_kelas} (Boleh kosong atau diisi langsung)
              </label>
              <textarea
                rows={3}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Tuliskan masukan Anda mengenai materi, penyampaian trainer, fasilitas, atau topik yang perlu diperdalam..."
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-all leading-relaxed"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnon}
                  onChange={(e) => setIsAnon(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-amber-400"
                />
                <span>Kirim secara Anonim (Tanpa mencantumkan nama peserta)</span>
              </label>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Feedback</span>
              </button>
            </div>
          </form>

          {/* List of Recent Feedbacks for Selected Class */}
          <div className="pt-6 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Daftar Masukan Terbaru Peserta:</span>
              </h4>
              <span className="text-[11px] text-amber-300 font-mono">
                {feedbacks.length} Feedback Terdaftar
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {feedbacks.map((fb) => {
                const fbClass = mockClasses.find((c) => c.id === fb.class_id);
                return (
                  <div key={fb.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-amber-300">
                          {fb.participant_id ? participant.nama : 'Peserta Anonim'}
                        </span>
                        {fbClass && (
                          <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-400 border border-slate-800">
                            {fbClass.nama_kelas}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center text-amber-400">
                        {Array.from({ length: fb.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    {fb.pesan && (
                      <p className="text-slate-300 italic bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                        "{fb.pesan}"
                      </p>
                    )}
                    <div className="text-[10px] text-slate-500 text-right">{fb.tanggal}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    )}

      </main>

      {/* Floating Action Button (FAB) for Instant Feedback */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsFeedbackModalOpen(true)}
          className="group px-4 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-2xl shadow-2xl shadow-amber-500/40 border border-amber-300/50 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2.5 cursor-pointer"
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5 text-slate-950" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full" />
          </div>
          <span className="text-xs font-black tracking-wide">Kasih Masukan untuk Kelas Ini</span>
        </button>
      </div>

      {/* Material Preview Modal */}
      <MaterialModal
        material={activeMaterialPreview}
        onClose={() => setActiveMaterialPreview(null)}
      />

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        selectedClass={selectedClass}
        batchId={participant.batch_id}
        participantId={participant.id}
        onSubmitFeedback={handleAddFeedback}
      />
    </div>
  );
};

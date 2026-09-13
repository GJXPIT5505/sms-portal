import React, { useState } from 'react';
import {
  ClassItem,
  MaterialItem,
  BatchItem,
  ParticipantItem,
  FeedbackItem,
  AdminItem,
} from '../../types';
import { KelolaKelasMateri } from './KelolaKelasMateri';
import { KelolaPesertaBatch } from './KelolaPesertaBatch';
import { ManajemenAdmin } from './ManajemenAdmin';
import { GeneratorSertifikat } from './GeneratorSertifikat';
import { RekapFeedback } from './RekapFeedback';
import { RegistrationManager } from './RegistrationManager';
import { PanduanTimSMS } from './PanduanTimSMS';
import { ModulKeuangan } from './ModulKeuangan';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Award,
  MessageSquare,
  HelpCircle,
  DollarSign,
  LogOut,
  Shield,
  User,
  ArrowLeftRight,
  TrendingUp,
  Calendar,
  Clock,
  Sparkles,
  ChevronRight,
  Menu,
  X as XIcon,
  UserPlus
} from 'lucide-react';

interface AdminDashboardProps {
  classes: ClassItem[];
  materials: MaterialItem[];
  batches: BatchItem[];
  participants: ParticipantItem[];
  feedbacks: FeedbackItem[];
  admins: AdminItem[];
  onAddClass?: (newClass: ClassItem) => void;
  onUpdateClass?: (updatedClass: ClassItem) => void;
  onDeleteClass?: (id: string) => void;
  onAddMaterial: (newMat: MaterialItem) => void;
  onUpdateMaterial: (updatedMat: MaterialItem) => void;
  onDeleteMaterial: (id: string) => void;
  onAddBatch: (newBatch: BatchItem) => void;
  onUpdateBatch?: (updatedBatch: BatchItem) => void;
  onDeleteBatch?: (id: string) => void;
  onAddParticipant: (newParticipant: ParticipantItem) => void;
  onUpdateParticipant?: (updatedParticipant: ParticipantItem) => void;
  onDeleteParticipant: (participantId: string) => void;
  onUpdateParticipantCertificate: (participantId: string, status: 'sudah' | 'belum', noCert?: string, urlCert?: string) => void;
  onDeleteFeedback: (id: string) => void;
  onAddAdmin: (newAdmin: AdminItem) => void;
  onDeleteAdmin: (id: string) => void;
  onLogoutAdmin: () => void;
  onSwitchToParticipant: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  classes,
  materials,
  batches,
  participants,
  feedbacks,
  admins,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  onAddBatch,
  onUpdateBatch,
  onDeleteBatch,
  onAddParticipant,
  onUpdateParticipant,
  onDeleteParticipant,
  onUpdateParticipantCertificate,
  onDeleteFeedback,
  onAddAdmin,
  onDeleteAdmin,
  onLogoutAdmin,
  onSwitchToParticipant,
}) => {
  const [activeMenu, setActiveMenu] = useState<
    'overview' | 'classes_materials' | 'participants_batches' | 'finance' | 'certificates' | 'feedbacks' | 'guidelines' | 'admins' | 'registrations'
  >('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Overview metrics
  const totalParticipants = participants.length;
  const activeBatchesCount = batches.filter((b) => b.status === 'berlangsung').length;
  const totalFeedbacks = feedbacks.length;
  const pendingCertificatesCount = participants.filter((p) => p.status_sertifikat === 'belum').length;

  const menuItems = [
    {
      id: 'overview',
      label: 'Ringkasan',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'classes_materials',
      label: 'Kelola Kelas & Materi',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'participants_batches',
      label: 'Kelola Peserta & Batch',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'finance',
      label: 'Modul Keuangan (RAB)',
      icon: <DollarSign className="w-4 h-4" />,
    },
    {
      id: 'certificates',
      label: 'Generator Sertifikat',
      icon: <Award className="w-4 h-4" />,
    },
    {
      id: 'feedbacks',
      label: 'Rekap Feedback',
      icon: <MessageSquare className="w-4 h-4" />,
    },
    {
      id: 'guidelines',
      label: 'Panduan Tim SMS',
      icon: <HelpCircle className="w-4 h-4" />,
    },
    {
      id: 'admins',
      label: 'Manajemen Admin',
      icon: <Shield className="w-4 h-4" />,
    },
    {
      id: 'registrations',
      label: 'Kelola Pendaftar',
      icon: <UserPlus className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-amber-500/20 p-4 sm:p-6 flex flex-col justify-between shrink-0 shadow-2xl print:hidden">
        <div className="space-y-6">
          
          {/* Admin Header Branding */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <img
                src="/logo_sms_new.png"
                alt="Logo SMS Admin"
                className="w-10 h-10 object-contain filter drop-shadow-md shrink-0"
              />
              <div>
                <h1 className="font-extrabold text-sm text-white tracking-wide">
                  Control Panel SMS
                </h1>
                <p className="text-[10px] text-[#A3B29F] font-mono font-bold">
                  TIM ADMINISTRATOR
                </p>
              </div>
            </div>
            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
            >
              {isMobileMenuOpen ? <XIcon className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Navigation Items - Hidden on mobile unless open */}
          <nav className={`space-y-1.5 ${isMobileMenuOpen ? 'block' : 'hidden'} md:block`}>
            {menuItems.map((item) => {
              const isActive = activeMenu === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveMenu(item.id as any);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>

                  {item.id === 'certificates' && pendingCertificatesCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-900/60 text-amber-300 border border-amber-500/40">
                      {pendingCertificatesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Actions */}
        <div className={`pt-6 border-t border-slate-800 space-y-2 ${isMobileMenuOpen ? 'block' : 'hidden'} md:block`}>
          <button
            onClick={onSwitchToParticipant}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-all cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Ke Portal Peserta</span>
          </button>

          <button
            onClick={onLogoutAdmin}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      {/* MAIN ADMIN CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto print:p-0 print:overflow-visible print:bg-white print:text-black">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* PAGE 1: RINGKASAN (OVERVIEW) */}
          {activeMenu === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                  Overview Dashboard
                </span>
                <h2 className="text-2xl font-black text-white mt-0.5">
                  Selamat Datang, Tim Administrator SMS
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ringkasan aktivitas pelatihan Sekolah Mengelola Sekolah (SMS IDN).
                </p>
              </div>

              {/* KPI Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Peserta */}
                <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Total Peserta Terdaftar</span>
                    <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-white font-mono">{totalParticipants}</div>
                  <p className="text-[11px] text-amber-300">Tersebar di 4 kelas SMS</p>
                </div>

                {/* Batch Aktif */}
                <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Batch Berlangsung</span>
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Calendar className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-white font-mono">{activeBatchesCount}</div>
                  <p className="text-[11px] text-emerald-300">Pelatihan aktif minggu ini</p>
                </div>

                {/* Total Feedback */}
                <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Total Feedback Masuk</span>
                    <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-white font-mono">{totalFeedbacks}</div>
                  <p className="text-[11px] text-sky-300">Rating & masukan peserta</p>
                </div>

                {/* Sertifikat Belum Terbit */}
                <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Sertifikat Belum Terbit</span>
                    <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-amber-400 font-mono">{pendingCertificatesCount}</div>
                  <p className="text-[11px] text-amber-300/80">Menunggu verifikasi admin</p>
                </div>
              </div>

              {/* Quick Jump Action Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setActiveMenu('classes_materials')}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer space-y-2 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white group-hover:text-amber-300 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      <span>Kelola Kelas & Tambah Modul Materi</span>
                    </h3>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-xs text-slate-400">
                    Atur materi 4 kelas SMS, upload file PDF, slide presentasi, dan tautan video pelatihan.
                  </p>
                </button>

                <button
                  onClick={() => setActiveMenu('participants_batches')}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer space-y-2 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white group-hover:text-amber-300 flex items-center gap-2">
                      <Users className="w-4 h-4 text-amber-400" />
                      <span>Tambah Peserta & Buka Batch Pelatihan</span>
                    </h3>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-xs text-slate-400">
                    Pendaftaran peserta manual, token otomatis, import Excel/CSV, serta pembuatan jadwal batch.
                  </p>
                </button>
              </div>

              {/* Recent Participants List Preview */}
              <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-white">Daftar Peserta Terbaru Terdaftar</h3>
                  <button
                    onClick={() => setActiveMenu('participants_batches')}
                    className="text-xs font-bold text-amber-400 hover:underline cursor-pointer"
                  >
                    Lihat Semua ({participants.length}) &rarr;
                  </button>
                </div>

                <div className="divide-y divide-slate-800/80">
                  {participants.slice(0, 4).map((p) => {
                    const b = batches.find((item) => item.id === p.batch_id);
                    const c = classes.find((item) => item.id === b?.class_id);

                    return (
                      <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-white">{p.nama}</div>
                          <div className="text-[11px] text-amber-300">{p.asal_yayasan_sekolah}</div>
                        </div>

                        <div className="text-right">
                          <div className="font-bold text-slate-300">{c?.nama_kelas}</div>
                          <div className="text-[11px] text-slate-400 font-mono">Token: {p.token_pribadi}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* PAGE 2: KELOLA KELAS & MATERI */}
          {activeMenu === 'classes_materials' && (
            <div className="animate-fade-in-up">
              <KelolaKelasMateri
                classes={classes}
                materials={materials}
                batches={batches}
                onAddClass={onAddClass}
                onUpdateClass={onUpdateClass}
                onDeleteClass={onDeleteClass}
                onAddMaterial={onAddMaterial}
                onUpdateMaterial={onUpdateMaterial}
                onDeleteMaterial={onDeleteMaterial}
              />
            </div>
          )}

          {/* PAGE 3: KELOLA PESERTA & BATCH */}
          {activeMenu === 'participants_batches' && (
            <div className="animate-fade-in-up">
              <KelolaPesertaBatch
                classes={classes}
                batches={batches}
                participants={participants}
                onAddBatch={onAddBatch}
                onUpdateBatch={onUpdateBatch}
                onDeleteBatch={onDeleteBatch}
                onAddParticipant={onAddParticipant}
                onUpdateParticipant={onUpdateParticipant}
                onDeleteParticipant={onDeleteParticipant}
              />
            </div>
          )}

          {/* PAGE 4: MODUL KEUANGAN (RAB) */}
          {activeMenu === 'finance' && (
            <div className="animate-fade-in">
              <ModulKeuangan classes={classes} batches={batches} />
            </div>
          )}

          {/* PAGE 5: GENERATOR SERTIFIKAT */}
          {activeMenu === 'certificates' && (
            <div className="animate-fade-in">
              <GeneratorSertifikat
                participants={participants}
                classes={classes}
                batches={batches}
                onUpdateParticipantStatus={onUpdateParticipantCertificate}
                onUpdateBatch={onUpdateBatch}
                onNavigateToPeserta={() => setActiveMenu('participants_batches')}
              />
            </div>
          )}

          {/* PAGE 5: REKAP FEEDBACK */}
          {activeMenu === 'feedbacks' && (
            <div className="animate-fade-in">
              <RekapFeedback
                feedbacks={feedbacks}
                classes={classes}
                batches={batches}
                participants={participants}
                onDeleteFeedback={onDeleteFeedback}
              />
            </div>
          )}

          {/* PAGE 6: PANDUAN TIM SMS */}
          {activeMenu === 'guidelines' && (
            <div className="animate-fade-in">
              <PanduanTimSMS />
            </div>
          )}

          {/* PAGE 7: MANAJEMEN ADMIN */}
          {activeMenu === 'admins' && (
            <div className="animate-fade-in">
              <ManajemenAdmin
                admins={admins}
                onAddAdmin={onAddAdmin}
                onDeleteAdmin={onDeleteAdmin}
              />
            </div>
          )}

          {/* PAGE 8: KELOLA PENDAFTAR */}
          {activeMenu === 'registrations' && (
            <div className="animate-fade-in">
              <RegistrationManager
                batches={batches}
                onParticipantAdded={onAddParticipant}
              />
            </div>
          )}

        </div>
      </main>

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { ChecklistItem, PhaseKey, TaskStatus, SopItem } from '../../types';
import {
  HelpCircle,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  User,
  X,
  Sparkles,
  Layers,
  Calendar,
  CheckSquare,
  Square,
  ListTodo,
  FileText,
  Search,
  Filter,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react';

const INITIAL_SOPS: SopItem[] = [
  {
    id: 'sop-001',
    title: 'SOP Konsep 7-Eleven (07.00 - 23.00 WIB)',
    subtitle: 'Jadwal intensif pelatihan full praktek di lokasi IDN',
    icon: 'Clock',
    items: [
      '07.00 - 08.00 WIB: Sesi pembuka pagi, review materi hari sebelumnya & kesiapan laptop peserta.',
      '08.00 - 12.00 WIB: Sesi Praktek Utama 1 bersama Trainer Dedi Gunawan / Trainer Ahli.',
      '13.00 - 17.00 WIB: Sesi Praktek Utama 2, penyelesaian tugas langsung di tempat.',
      '19.30 - 23.00 WIB: Sesi Mentoring Malam, bedah kasus sekolah & tanya jawab mendalam.'
    ]
  },
  {
    id: 'sop-002',
    title: 'SOP Penerbitan Sertifikat',
    subtitle: 'Syarat kelulusan peserta untuk dapat di-download',
    icon: 'ShieldCheck',
    items: [
      'Kehadiran peserta minimal 90% selama 4 hari masa pelatihan.',
      'Mengumpulkan seluruh karya praktek (Misal: aplikasi AI sekolah / dokumen SOP kepsek / dsb).',
      'Admin mengklik tombol "Terbitkan Sertifikat" pada Generator Sertifikat Admin.'
    ]
  }
];

const INITIAL_CHECKLIST: ChecklistItem[] = [
  // H-14 (Persiapan Awal)
  {
    id: 'chk-001',
    fase: 'H-14',
    nama_tugas: 'Konfirmasi venue & lokasi pelatihan (IDN / Hotel)',
    pic: 'Ahmad (Logistik)',
    status: 'selesai',
    catatan: 'Venue IDN Training Center Pamulang sudah terkonfirmasi & terbayar.',
  },
  {
    id: 'chk-002',
    fase: 'H-14',
    nama_tugas: 'Kirim undangan resmi & broadcast reminder ke calon peserta',
    pic: 'Siti (Sekretariat)',
    status: 'selesai',
    catatan: 'Broadcasting WA via portal SMS sudah dikirim ke 30 pendaftar.',
  },
  {
    id: 'chk-003',
    fase: 'H-14',
    nama_tugas: 'Siapkan token login pribadi & token unlock kelas peserta',
    pic: 'Budi (Admin IT)',
    status: 'selesai',
    catatan: 'Token SMS-XXXX-XXXX sudah ter-generate di database SMS.',
  },

  // H-7 (Materi & Perlengkapan)
  {
    id: 'chk-004',
    fase: 'H-7',
    nama_tugas: 'Cetak materi cadangan & handout modul pelatihan',
    pic: 'Siti (Sekretariat)',
    status: 'proses',
    catatan: '50 buku modul sedang dalam proses cetak di percetakan mitra.',
  },
  {
    id: 'chk-005',
    fase: 'H-7',
    nama_tugas: 'Cek perlengkapan (Proyektor HD, Sound System, Banner, Terminal Listrik)',
    pic: 'Budi (Admin IT)',
    status: 'proses',
    catatan: '2 unit proyektor & 10 rol stopkontak siap. Sound system dipastikan H-3.',
  },
  {
    id: 'chk-006',
    fase: 'H-7',
    nama_tugas: 'Briefing internal tim SMS IDN & penetapan PIC per divisi',
    pic: 'Dedi Gunawan (Trainer Utama)',
    status: 'belum',
    catatan: 'Briefing Zoom panitia dijadwalkan H-5 pukul 19.30 WIB.',
  },

  // H-1 (Gladi & Konsumsi)
  {
    id: 'chk-007',
    fase: 'H-1',
    nama_tugas: 'Gladi bersih alur acara & test koneksi Wi-Fi lokasi',
    pic: 'Budi (Admin IT)',
    status: 'belum',
    catatan: 'Pastikan SSID khusus peserta memadai untuk 30+ device bersamaan.',
  },
  {
    id: 'chk-008',
    fase: 'H-1',
    nama_tugas: 'Siapkan sistem absensi & QR check-in peserta',
    pic: 'Ahmad (Logistik)',
    status: 'belum',
    catatan: 'Cetak lembar kehadiran fisik sebagai backup sistem online.',
  },
  {
    id: 'chk-009',
    fase: 'H-1',
    nama_tugas: 'Siapkan konsumsi (Lauk Halal, dekat Masjid jika acara luring)',
    pic: 'Siti (Sekretariat)',
    status: 'belum',
    catatan: 'Katering Makanan Halal disiapkan untuk 4 hari (pagi, siang, malam).',
  },

  // Hari-H (Pelaksanaan)
  {
    id: 'chk-010',
    fase: 'Hari-H',
    nama_tugas: 'Eksekusi susunan acara per jam (Konsep 7-Eleven: 07.00 - 23.00 WIB)',
    pic: 'Dedi Gunawan (Trainer Utama)',
    status: 'belum',
    catatan: 'Sesi Pagi (07.00), Praktek 1 (08.00), Praktek 2 (13.00), Mentoring (19.30).',
  },
  {
    id: 'chk-011',
    fase: 'Hari-H',
    nama_tugas: 'PIC tiap sesi & pendampingan teknis laptop/software peserta',
    pic: 'Budi (Admin IT)',
    status: 'belum',
    catatan: 'Standby membantu peserta saat praktek software manajemen & AI.',
  },
  {
    id: 'chk-012',
    fase: 'Hari-H',
    nama_tugas: 'Dokumentasi foto, video highlight, dan testimoni peserta',
    pic: 'Tim Media SMS',
    status: 'belum',
    catatan: 'Ambil foto suasana belajar & video testimoni di sesi jeda.',
  },

  // Pasca Acara (Evaluasi & Sertifikat)
  {
    id: 'chk-013',
    fase: 'Pasca-Acara',
    nama_tugas: 'Input peserta ke sistem SMS Portal & verifikasi kelulusan',
    pic: 'Ahmad (Logistik)',
    status: 'belum',
    catatan: 'Verifikasi tingkat kehadiran minimal 90% sebelum terbit sertifikat.',
  },
  {
    id: 'chk-014',
    fase: 'Pasca-Acara',
    nama_tugas: 'Kirim link feedback form & kuesioner evaluasi acara',
    pic: 'Siti (Sekretariat)',
    status: 'belum',
    catatan: 'Broadcast link form evaluasi ke grup WA kelas.',
  },
  {
    id: 'chk-015',
    fase: 'Pasca-Acara',
    nama_tugas: 'Proses penerbitan nomor sertifikat resmi di Generator Sertifikat',
    pic: 'Budi (Admin IT)',
    status: 'belum',
    catatan: 'Format nomor: SMS/[KODE_KELAS]/[NOMOR_URUT]/[TAHUN]',
  },
  {
    id: 'chk-016',
    fase: 'Pasca-Acara',
    nama_tugas: 'Sesi evaluasi internal tim & catatan perbaikan batch berikutnya',
    pic: 'Dedi Gunawan (Trainer Utama)',
    status: 'belum',
    catatan: 'Rapat evaluasi H+2 pasca penutupan acara.',
  },
];

const PHASE_DETAILS: Record<
  PhaseKey,
  { title: string; subtitle: string; iconBg: string; badgeColor: string }
> = {
  'H-30': {
    title: 'H-30 (Perencanaan Awal)',
    subtitle: 'Perencanaan konsep acara, budget, dan penyusunan panitia',
    iconBg: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    badgeColor: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
  },
  'H-14': {
    title: 'H-14 (Persiapan Awal)',
    subtitle: 'Konfirmasi tempat, pendaftaran, dan penerbitan token awal',
    iconBg: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    badgeColor: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
  },
  'H-7': {
    title: 'H-7 (Logistik & Modul)',
    subtitle: 'Persiapan materi, cetak modul, cek proyektor & briefing tim',
    iconBg: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    badgeColor: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
  },
  'H-1': {
    title: 'H-1 (Gladi & Konsumsi)',
    subtitle: 'Gladi bersih venue, gladi absensi QR & katering makanan halal',
    iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  },
  'Hari-H': {
    title: 'Hari-H (Pelaksanaan 7-Eleven)',
    subtitle: 'Rundown 07.00 - 23.00 WIB, pendampingan teknis & dokumentasi',
    iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  },
  'Pasca-Acara': {
    title: 'Pasca Acara (Evaluasi & Sertifikat)',
    subtitle: 'Input data akhir, kirim feedback form, terbitkan sertifikat & evaluasi',
    iconBg: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    badgeColor: 'bg-purple-500/10 text-purple-300 border-purple-500/30',
  },
};

const TEAM_PIC_SUGGESTIONS = [
  'Ahmad (Logistik)',
  'Siti (Sekretariat)',
  'Budi (Admin IT)',
  'Dedi Gunawan (Trainer Utama)',
  'Tim Media SMS',
  'Panitia Lapangan',
];

export const PanduanTimSMS: React.FC = () => {
  // Checklist Data State with LocalStorage persistence
  const [items, setItems] = useState<ChecklistItem[]>(() => {
    const saved = localStorage.getItem('sms_portal_checklist_items');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_CHECKLIST;
      }
    }
    return INITIAL_CHECKLIST;
  });

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem('sms_portal_checklist_items', JSON.stringify(items));
  }, [items]);

  // SOP Data State with LocalStorage persistence
  const [sops, setSops] = useState<SopItem[]>(() => {
    const saved = localStorage.getItem('sms_portal_sops');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_SOPS;
      }
    }
    return INITIAL_SOPS;
  });

  useEffect(() => {
    localStorage.setItem('sms_portal_sops', JSON.stringify(sops));
  }, [sops]);

  // SOP Modal State
  const [isSopModalOpen, setIsSopModalOpen] = useState<boolean>(false);
  const [editingSop, setEditingSop] = useState<SopItem | null>(null);
  const [formSopTitle, setFormSopTitle] = useState<string>('');
  const [formSopSubtitle, setFormSopSubtitle] = useState<string>('');
  const [formSopItems, setFormSopItems] = useState<string>('');

  const handleOpenAddSopModal = () => {
    setEditingSop(null);
    setFormSopTitle('');
    setFormSopSubtitle('');
    setFormSopItems('');
    setIsSopModalOpen(true);
  };

  const handleOpenEditSopModal = (sop: SopItem) => {
    setEditingSop(sop);
    setFormSopTitle(sop.title);
    setFormSopSubtitle(sop.subtitle);
    setFormSopItems(sop.items.join('\n'));
    setIsSopModalOpen(true);
  };

  const handleSubmitSopModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSopTitle.trim()) return;

    const itemsArray = formSopItems.split('\n').filter(i => i.trim() !== '');

    if (editingSop) {
      setSops((prev) =>
        prev.map((s) =>
          s.id === editingSop.id
            ? {
                ...s,
                title: formSopTitle.trim(),
                subtitle: formSopSubtitle.trim(),
                items: itemsArray,
              }
            : s
        )
      );
    } else {
      const newSop: SopItem = {
        id: `sop-${Date.now()}`,
        title: formSopTitle.trim(),
        subtitle: formSopSubtitle.trim(),
        icon: 'CheckCircle2', // default icon
        items: itemsArray,
      };
      setSops((prev) => [...prev, newSop]);
    }
    setIsSopModalOpen(false);
  };

  const handleDeleteSop = (id: string) => {
    if (confirm('Hapus SOP ini?')) {
      setSops((prev) => prev.filter((s) => s.id !== id));
    }
  };

  // Filters State
  const [selectedPhase, setSelectedPhase] = useState<PhaseKey | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<ChecklistItem | null>(null);

  // Form State inside Modal
  const [formFase, setFormFase] = useState<PhaseKey>('H-14');
  const [formNamaTugas, setFormNamaTugas] = useState<string>('');
  const [formPic, setFormPic] = useState<string>('');
  const [formStatus, setFormStatus] = useState<TaskStatus>('belum');
  const [formCatatan, setFormCatatan] = useState<string>('');

  // Open modal for new item
  const handleOpenAddModal = (faseInitial?: PhaseKey) => {
    setEditingItem(null);
    setFormFase(faseInitial || 'H-14');
    setFormNamaTugas('');
    setFormPic('Ahmad (Logistik)');
    setFormStatus('belum');
    setFormCatatan('');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (item: ChecklistItem) => {
    setEditingItem(item);
    setFormFase(item.fase);
    setFormNamaTugas(item.nama_tugas);
    setFormPic(item.pic);
    setFormStatus(item.status);
    setFormCatatan(item.catatan);
    setIsModalOpen(true);
  };

  // Submit Modal (Add / Edit)
  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNamaTugas.trim()) return;

    if (editingItem) {
      // Update existing
      setItems((prev) =>
        prev.map((i) =>
          i.id === editingItem.id
            ? {
                ...i,
                fase: formFase,
                nama_tugas: formNamaTugas.trim(),
                pic: formPic.trim() || 'Tim SMS',
                status: formStatus,
                catatan: formCatatan.trim(),
              }
            : i
        )
      );
    } else {
      // Create new item
      const newItem: ChecklistItem = {
        id: `chk-${Date.now()}`,
        fase: formFase,
        nama_tugas: formNamaTugas.trim(),
        pic: formPic.trim() || 'Tim SMS',
        status: formStatus,
        catatan: formCatatan.trim(),
      };
      setItems((prev) => [...prev, newItem]);
    }

    setIsModalOpen(false);
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    if (confirm('Hapus tugas ini dari SOP checklist tim?')) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  // Quick Toggle Status: belum -> proses -> selesai -> belum
  const handleCycleStatus = (id: string) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          let nextStatus: TaskStatus = 'proses';
          if (i.status === 'belum') nextStatus = 'proses';
          else if (i.status === 'proses') nextStatus = 'selesai';
          else if (i.status === 'selesai') nextStatus = 'belum';

          return { ...i, status: nextStatus };
        }
        return i;
      })
    );
  };

  // Reset to initial default template
  const handleResetDefault = () => {
    if (confirm('Kembalikan checklist SOP ke format awal template SMS IDN?')) {
      setItems(INITIAL_CHECKLIST);
    }
  };

  // Overall Statistics Calculations
  const totalTasks = items.length;
  const completedTasks = items.filter((i) => i.status === 'selesai').length;
  const inProgressTasks = items.filter((i) => i.status === 'proses').length;
  const pendingTasks = items.filter((i) => i.status === 'belum').length;
  const overallPercentage = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Filtered Items
  const filteredItems = items.filter((item) => {
    if (selectedPhase !== 'ALL' && item.fase !== selectedPhase) return false;
    if (selectedStatus !== 'ALL' && item.status !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNama = item.nama_tugas.toLowerCase().includes(q);
      const matchPic = item.pic.toLowerCase().includes(q);
      const matchCatatan = item.catatan.toLowerCase().includes(q);
      if (!matchNama && !matchPic && !matchCatatan) return false;
    }
    return true;
  });

  const phasesList: PhaseKey[] = ['H-30', 'H-14', 'H-7', 'H-1', 'Hari-H', 'Pasca-Acara'];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SOP Hidup & Checklist Operasional Tim SMS</span>
          </div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
            <ListTodo className="w-7 h-7 text-amber-400" />
            <span>Panduan Tim & Checklist Pelatihan SMS IDN</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Panduan alur kerja serah terima tugas tim. Siapa pun anggota tim baru dapat langsung melihat progres dan melanjutkan persiapan acara.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => handleOpenAddModal()}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Tugas Baru</span>
          </button>

          <button
            onClick={handleResetDefault}
            title="Reset ke Template Awal"
            className="p-2.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 rounded-xl transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* OVERALL PROGRESS BAR CARD (Requirement 4) */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Progress Keseluruhan Checklist Acara SMS</span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              <strong className="text-white">{completedTasks}</strong> dari{' '}
              <strong className="text-white">{totalTasks}</strong> tugas selesai disiapkan
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-black text-amber-400 font-mono">
              {overallPercentage}%
            </span>
            <div className="text-right text-[11px] font-medium text-slate-400">
              <div className="text-emerald-400 font-bold">{completedTasks} Selesai</div>
              <div className="text-amber-300">{inProgressTasks} Dalam Proses</div>
              <div className="text-slate-400">{pendingTasks} Belum</div>
            </div>
          </div>
        </div>

        {/* Master Progress Bar */}
        <div className="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden border border-slate-800 p-0.5 flex">
          <div
            className="bg-emerald-500 h-full rounded-l-full transition-all duration-500"
            style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
            title={`Selesai: ${completedTasks}`}
          />
          <div
            className="bg-amber-500 h-full transition-all duration-500"
            style={{ width: `${(inProgressTasks / totalTasks) * 100}%` }}
            title={`Dalam Proses: ${inProgressTasks}`}
          />
        </div>

        {/* Breakdown Mini Progress per Phase */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          {phasesList.map((fase) => {
            const faseItems = items.filter((i) => i.fase === fase);
            const faseDone = faseItems.filter((i) => i.status === 'selesai').length;
            const faseTotal = faseItems.length;
            const fasePct = faseTotal ? Math.round((faseDone / faseTotal) * 100) : 0;

            return (
              <div
                key={fase}
                onClick={() => setSelectedPhase(selectedPhase === fase ? 'ALL' : fase)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  selectedPhase === fase
                    ? 'bg-amber-950/40 border-amber-500 ring-1 ring-amber-500/50'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-white mb-1">
                  <span>{fase}</span>
                  <span className="font-mono text-amber-400">{fasePct}%</span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="bg-amber-500 h-full transition-all"
                    style={{ width: `${fasePct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          
          {/* Search Bar */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tugas, PIC, atau catatan..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Phase Filter Tabs */}
          <div className="md:col-span-4">
            <select
              value={selectedPhase}
              onChange={(e) => setSelectedPhase(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer font-semibold"
            >
              <option value="ALL">Semua Fase Pelatihan</option>
              <option value="H-30">H-30 (Perencanaan Awal)</option>
              <option value="H-14">H-14 (Persiapan Awal)</option>
              <option value="H-7">H-7 (Logistik & Modul)</option>
              <option value="H-1">H-1 (Gladi & Konsumsi)</option>
              <option value="Hari-H">Hari-H (Pelaksanaan 7-Eleven)</option>
              <option value="Pasca-Acara">Pasca Acara (Evaluasi & Sertifikat)</option>
            </select>
          </div>

          {/* Status Filter Tabs */}
          <div className="md:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer font-semibold"
            >
              <option value="ALL">Semua Status Tugas</option>
              <option value="belum">Belum Dikerjakan</option>
              <option value="proses">Dalam Proses</option>
              <option value="selesai">Sudah Selesai</option>
            </select>
          </div>
        </div>
      </div>

      {/* CHECKLIST ITEMS LIST BY PHASE GROUPS (Requirement 1 & 3) */}
      <div className="space-y-6">
        {phasesList
          .filter((fase) => selectedPhase === 'ALL' || selectedPhase === fase)
          .map((fase) => {
            const phaseInfo = PHASE_DETAILS[fase];
            const phaseItems = filteredItems.filter((i) => i.fase === fase);

            if (selectedPhase === 'ALL' && phaseItems.length === 0 && searchQuery) {
              return null; // Hide empty phase groups during search
            }

            const faseDone = phaseItems.filter((i) => i.status === 'selesai').length;

            return (
              <div
                key={fase}
                className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4"
              >
                {/* Phase Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold shrink-0 border ${phaseInfo.iconBg}`}
                    >
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <span>{phaseInfo.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border ${phaseInfo.badgeColor}`}
                        >
                          {faseDone} / {phaseItems.length} Selesai
                        </span>
                      </h3>
                      <p className="text-[11px] text-slate-400">{phaseInfo.subtitle}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenAddModal(fase)}
                    className="self-start sm:self-auto px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Tugas {fase}</span>
                  </button>
                </div>

                {/* Phase Checklist Table / Item Cards */}
                <div className="space-y-3">
                  {phaseItems.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800">
                      Belum ada tugas di fase ini. Klik "+ Tambah Tugas" di atas.
                    </div>
                  ) : (
                    phaseItems.map((item) => {
                      const isSelesai = item.status === 'selesai';
                      const isProses = item.status === 'proses';

                      return (
                        <div
                          key={item.id}
                          className={`p-4 rounded-xl border transition-all space-y-3 shadow-md ${
                            isSelesai
                              ? 'bg-slate-950/40 border-emerald-500/30 opacity-90'
                              : isProses
                              ? 'bg-slate-950 border-amber-500/50 shadow-amber-500/5'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            
                            {/* Left: Quick Checkbox & Task Title */}
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <button
                                onClick={() => handleCycleStatus(item.id)}
                                title="Klik untuk ubah status tugas"
                                className="mt-0.5 p-1 text-slate-400 hover:scale-110 transition-transform cursor-pointer shrink-0"
                              >
                                {isSelesai ? (
                                  <CheckSquare className="w-5 h-5 text-emerald-400" />
                                ) : isProses ? (
                                  <div className="w-5 h-5 rounded border-2 border-amber-400 bg-amber-500/20 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                                  </div>
                                ) : (
                                  <Square className="w-5 h-5 text-slate-600" />
                                )}
                              </button>

                              <div className="space-y-1 min-w-0">
                                <h4
                                  className={`text-xs font-bold leading-snug ${
                                    isSelesai
                                      ? 'text-slate-400 line-through'
                                      : 'text-white'
                                  }`}
                                >
                                  {item.nama_tugas}
                                </h4>

                                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                  {/* PIC Badge */}
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-amber-300 font-medium">
                                    <User className="w-3 h-3 text-amber-400" />
                                    <span>PIC: {item.pic}</span>
                                  </span>

                                  {/* Status Badge */}
                                  <button
                                    onClick={() => handleCycleStatus(item.id)}
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border cursor-pointer transition-transform hover:scale-105 ${
                                      isSelesai
                                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                        : isProses
                                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                        : 'bg-slate-800 text-slate-400 border-slate-700'
                                    }`}
                                  >
                                    {isSelesai
                                      ? '✓ Selesai'
                                      : isProses
                                      ? '⚡ Dalam Proses'
                                      : '○ Belum Dikerjakan'}
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Right Actions: Edit & Delete */}
                            <div className="flex items-center gap-1.5 self-end md:self-center shrink-0">
                              <button
                                onClick={() => handleOpenEditModal(item)}
                                className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg border border-slate-800 transition-all cursor-pointer"
                                title="Edit Tugas"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className="p-2 bg-slate-900 hover:bg-red-950/50 text-slate-400 hover:text-red-400 rounded-lg border border-slate-800 hover:border-red-500/30 transition-all cursor-pointer"
                                title="Hapus Tugas"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Notes Textarea / Display */}
                          {item.catatan && (
                            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800/80 text-[11px] text-slate-300 italic flex items-start gap-2">
                              <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                              <p className="leading-relaxed">{item.catatan}</p>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
      </div>

      {/* DYNAMIC SOP REFERENCE CARDS */}
      <div className="pt-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span>SOP Standar Operasional & Aturan Main</span>
          </h3>
          <button
            onClick={handleOpenAddSopModal}
            className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah SOP Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sops.length === 0 ? (
            <div className="col-span-2 p-6 text-center text-xs text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800">
              Belum ada data SOP. Silakan tambahkan SOP baru.
            </div>
          ) : (
            sops.map((sop) => (
              <div key={sop.id} className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col relative group">
                <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenEditSopModal(sop)} className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-lg cursor-pointer transition-colors" title="Edit SOP">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDeleteSop(sop.id)} className="p-1.5 bg-slate-950 hover:bg-red-900/50 text-slate-300 hover:text-red-400 rounded-lg cursor-pointer transition-colors" title="Hapus SOP">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                <div className="flex items-center gap-3 border-b border-slate-800 pb-3 pr-16">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    {sop.icon === 'ShieldCheck' ? <ShieldCheck className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{sop.title}</h3>
                    <p className="text-[11px] text-slate-400">{sop.subtitle}</p>
                  </div>
                </div>

                <ul className="space-y-3 text-xs text-slate-300 flex-1">
                  {sop.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item.includes(':') ? (
                        <><strong>{item.split(':')[0]}:</strong> {item.substring(item.indexOf(':') + 1)}</>
                      ) : item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MODAL FORM: TAMBAH / EDIT TUGAS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-scale-up">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-amber-400" />
                <span>{editingItem ? 'Edit Tugas SOP' : 'Tambah Tugas Baru'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="space-y-4 text-xs">
              
              {/* Fase Selection */}
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Fase Pelatihan</label>
                <select
                  value={formFase}
                  onChange={(e) => setFormFase(e.target.value as PhaseKey)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400 cursor-pointer font-semibold"
                >
                  <option value="H-30">H-30 (Perencanaan Awal)</option>
                  <option value="H-14">H-14 (Persiapan Awal)</option>
                  <option value="H-7">H-7 (Logistik & Modul)</option>
                  <option value="H-1">H-1 (Gladi & Konsumsi)</option>
                  <option value="Hari-H">Hari-H (Pelaksanaan 7-Eleven)</option>
                  <option value="Pasca-Acara">Pasca Acara (Evaluasi & Sertifikat)</option>
                </select>
              </div>

              {/* Nama Tugas */}
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Nama Tugas / Aktivitas</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Konfirmasi katering makanan halal..."
                  value={formNamaTugas}
                  onChange={(e) => setFormNamaTugas(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* PIC Selection */}
              <div className="space-y-1">
                <label className="font-bold text-slate-300">PIC (Person in Charge)</label>
                <input
                  type="text"
                  placeholder="Isi nama PIC atau pilih dari saran..."
                  value={formPic}
                  onChange={(e) => setFormPic(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
                
                {/* Suggestions Pills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {TEAM_PIC_SUGGESTIONS.map((sug) => (
                    <button
                      type="button"
                      key={sug}
                      onClick={() => setFormPic(sug)}
                      className="text-[10px] bg-slate-950 hover:bg-slate-800 border border-slate-800 text-amber-300 px-2 py-0.5 rounded cursor-pointer transition-colors"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Selection */}
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Status Tugas</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'belum', label: 'Belum' },
                    { key: 'proses', label: 'Dalam Proses' },
                    { key: 'selesai', label: 'Selesai' },
                  ].map((s) => (
                    <button
                      type="button"
                      key={s.key}
                      onClick={() => setFormStatus(s.key as TaskStatus)}
                      className={`py-2 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        formStatus === s.key
                          ? s.key === 'selesai'
                            ? 'bg-emerald-500 text-slate-950'
                            : s.key === 'proses'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-700 text-white'
                          : 'bg-slate-950 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Catatan Tambahan */}
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Catatan Tambahan (Opsional)</label>
                <textarea
                  rows={3}
                  placeholder="Detail instruksi, tempat, atau nomor kontak penting..."
                  value={formCatatan}
                  onChange={(e) => setFormCatatan(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg cursor-pointer transition-all"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Tambah Tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    {/* MODAL FORM: TAMBAH / EDIT SOP */}
    {isSopModalOpen && (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-scale-up">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>{editingSop ? 'Edit SOP' : 'Tambah SOP Baru'}</span>
            </h3>
            <button
              onClick={() => setIsSopModalOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmitSopModal} className="space-y-4 text-xs">
            {/* Judul SOP */}
            <div className="space-y-1">
              <label className="font-bold text-slate-300">Judul SOP</label>
              <input
                type="text"
                required
                placeholder="Contoh: SOP Konsep 7-Eleven..."
                value={formSopTitle}
                onChange={(e) => setFormSopTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Subjudul */}
            <div className="space-y-1">
              <label className="font-bold text-slate-300">Subjudul / Deskripsi Singkat</label>
              <input
                type="text"
                placeholder="Penjelasan singkat tujuan SOP..."
                value={formSopSubtitle}
                onChange={(e) => setFormSopSubtitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Butir-butir SOP */}
            <div className="space-y-1">
              <label className="font-bold text-slate-300">Poin-poin Instruksi SOP (Satu poin per baris)</label>
              <textarea
                required
                rows={6}
                placeholder="Ketik poin pertama di sini...&#10;Tekan Enter untuk poin kedua...&#10;Gunakan format 'Waktu: Deskripsi' jika ada jadwal."
                value={formSopItems}
                onChange={(e) => setFormSopItems(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsSopModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg cursor-pointer transition-all"
              >
                {editingSop ? 'Simpan Perubahan' : 'Tambah SOP'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    </div>
  );
};

import React, { useState } from 'react';
import {
  FinanceEvent,
  IncomeItem,
  ExpenseItem,
  EvaluationPoint,
  ActionItem,
  TeamMember,
  AgendaItem,
  EvaluationCategory,
  PriorityLevel,
  ClassItem,
  BatchItem,
} from '../../types';
import {
  FileText,
  Printer,
  Download,
  ArrowLeft,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Building,
  MapPin,
  Calendar,
  Users,
  Award,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Layers,
  ChevronRight,
  ShieldCheck,
  Briefcase,
  HelpCircle,
  Eye,
  FileSpreadsheet,
} from 'lucide-react';

interface GeneratorLPJProps {
  event: FinanceEvent;
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  classes: ClassItem[];
  batches: BatchItem[];
  onBack: () => void;
  onUpdateEvent: (updatedEvent: FinanceEvent) => void;
}

// TODO: Export asli akan pakai library seperti docx atau pdf-lib di Cloudflare Worker,
// dengan template LPJ (kop surat, halaman pengesahan tanda tangan direktur) yang bisa diupload admin

const EVAL_CATEGORIES: EvaluationCategory[] = [
  'Perencanaan & Persiapan',
  'Administrasi & Keuangan',
  'Itinerary/Jadwal',
  'Peserta & Komunikasi',
  'Konten/Materi',
  'Dokumentasi',
  'Operasional',
];

export const GeneratorLPJ: React.FC<GeneratorLPJProps> = ({
  event,
  incomes,
  expenses,
  classes,
  batches,
  onBack,
  onUpdateEvent,
}) => {
  // Mode View: 'editor' (Form Data LPJ) vs 'preview' (Dokumen LPJ Formal)
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('preview');

  // Local Editable States for LPJ Metadata
  const [lokasi, setLokasi] = useState<string>(
    event.lokasi_kegiatan || 'IDN Training Center Pamulang & Hotel Syariah'
  );
  const [penyelenggara, setPenyelenggara] = useState<string>(
    event.penyelenggara || 'SMS - Sekolah Mengelola Sekolah'
  );
  const [penyusun, setPenyusun] = useState<string>(
    event.penyusun_laporan || 'Tim Admin Diklat SMS IDN'
  );
  const [latarBelakang, setLatarBelakang] = useState<string>(
    event.latar_belakang ||
      'Perkembangan pengelolaan sekolah modern dan terintegrasi menuntut lembaga pendidikan Islam untuk senantiasa memperbarui tata kelola, kurikulum, serta mutu kepemimpinan secara berkelanjutan. Pelatihan ini diselenggarakan sebagai sarana pembekalan intensif, pembentukan standar operasional, dan penguatan jejaring antarsekolah mitra IDN.'
  );
  const [sasaranPeserta, setSasaranPeserta] = useState<string>(
    event.sasaran_peserta ||
      'Para Pengurus Yayasan, Kepala Sekolah, Wakil Kepala Sekolah, serta Staf IT/Manajemen Sekolah Islam.'
  );
  const [tanggalPembuatanLpj, setTanggalPembuatanLpj] = useState<string>(
    event.tanggal_pembuatan_lpj || event.tanggal_selesai || new Date().toISOString().split('T')[0]
  );

  // Multi-point Tujuan Kegiatan
  const getInitialTujuanList = () => {
    if (!event.tujuan_kegiatan) return [
      'Meningkatkan kapasitas teknis dan manajerial pengelola sekolah Islam mitra IDN.',
      'Membangun standar operasional prosedur (SOP) manajemen sekolah yang efektif dan berbasis digital.',
      'Mempererat ukhuwah dan silaturahmi antarpimpinan lembaga pendidikan di Indonesia.'
    ];
    if (typeof event.tujuan_kegiatan === 'string') {
      try {
        const parsed = JSON.parse(event.tujuan_kegiatan);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        // Fallback to array with the string itself if parsing fails but it has content
        if (event.tujuan_kegiatan.length > 0) return [event.tujuan_kegiatan];
      }
    }
    if (Array.isArray(event.tujuan_kegiatan) && event.tujuan_kegiatan.length > 0) {
      return event.tujuan_kegiatan;
    }
    return [];
  };

  const [tujuanList, setTujuanList] = useState<string[]>(getInitialTujuanList());
  const [newTujuanInput, setNewTujuanInput] = useState<string>('');

  // Tim Pelaksana
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { id: 'tm-1', nama: 'Ust. Dedi Gunawan', peran: 'Penanggung Jawab Program' },
    { id: 'tm-2', nama: 'Ust. Ahmad Fauzi', peran: 'Ketua Panitia Pelaksana' },
    { id: 'tm-3', nama: 'Siti Rahma, S.Pd', peran: 'Koordinator Acara & Konsumsi' },
    { id: 'tm-4', nama: 'Budi Santoso', peran: 'Sie Peralatan & Dokumentasi' },
  ]);
  const [newTeamNama, setNewTeamNama] = useState<string>('');
  const [newTeamPeran, setNewTeamPeran] = useState<string>('');

  // Agenda / Rangkaian Kegiatan
  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([
    {
      id: 'ag-1',
      hari_ke: 1,
      tanggal: event.tanggal_mulai,
      agenda: 'Registrasi peserta, Pembukaan resmi, Orientasi Program, dan Sesi 1: Fundamental Manajemen Sekolah.',
    },
    {
      id: 'ag-2',
      hari_ke: 2,
      tanggal: event.tanggal_mulai,
      agenda: 'Sesi 2 & 3: Integrasi AI & Infrastruktur IT Sekolah, Praktik Workshop Hands-on.',
    },
    {
      id: 'ag-3',
      hari_ke: 3,
      tanggal: event.tanggal_selesai,
      agenda: 'Sesi 4: Financial Planning & Simulasi Diskusi Kasus Sekolah, Evaluasi & Penutupan.',
    },
  ]);
  const [newAgendaHari, setNewAgendaHari] = useState<number>(1);
  const [newAgendaTgl, setNewAgendaTgl] = useState<string>(event.tanggal_mulai);
  const [newAgendaDetail, setNewAgendaDetail] = useState<string>('');

  // Poin Evaluasi
  const [evaluationPoints, setEvaluationPoints] = useState<EvaluationPoint[]>([
    {
      id: 'ev-1',
      finance_event_id: event.id,
      kategori: 'Perencanaan & Persiapan',
      temuan: 'Pendaftaran peserta melonjak pada H-3 sehingga koordinasi kamar hotel memerlukan upgrade mendadak.',
      prioritas: 'sedang',
    },
    {
      id: 'ev-2',
      finance_event_id: event.id,
      kategori: 'Konten/Materi',
      temuan: 'Materi praktik AI dan manajemen keuangan diminati tinggi, namun butuh waktu tambahan untuk tanya jawab.',
      prioritas: 'tinggi',
    },
    {
      id: 'ev-3',
      finance_event_id: event.id,
      kategori: 'Operasional',
      temuan: 'Ketersediaan stopkontak dan koneksi Wi-Fi di venue perlu dipastikan berkapasitas tinggi sebelum sesi dimulai.',
      prioritas: 'tinggi',
    },
  ]);

  const [newEvalCat, setNewEvalCat] = useState<EvaluationCategory>('Konten/Materi');
  const [newEvalTemuan, setNewEvalTemuan] = useState<string>('');
  const [newEvalPrioritas, setNewEvalPrioritas] = useState<PriorityLevel>('sedang');

  // Rencana Tindak Lanjut
  const [actionItems, setActionItems] = useState<ActionItem[]>([
    {
      id: 'act-1',
      finance_event_id: event.id,
      evaluation_point_id: 'ev-2',
      aksi: 'Menambah alokasi durasi klinik konsultasi privat 1-on-1 dengan trainer pada sesi malam.',
      pic_usulan: 'Tim Master Trainer SMS',
      target_waktu: 'Batch Selanjutnya',
      prioritas: 'tinggi',
    },
    {
      id: 'act-2',
      finance_event_id: event.id,
      evaluation_point_id: 'ev-3',
      aksi: 'Membawa perangkat terminal daya (stopkontak) tambahan dan router 5G dedicated.',
      pic_usulan: 'Sie Perlengkapan & IT',
      target_waktu: 'H-1 Sebelum Acara',
      prioritas: 'tinggi',
    },
  ]);

  const [newActAksi, setNewActAksi] = useState<string>('');
  const [newActPic, setNewActPic] = useState<string>('');
  const [newActTarget, setNewActTarget] = useState<string>('');
  const [newActPrioritas, setNewActPrioritas] = useState<PriorityLevel>('sedang');

  // Calculations from Finance Data
  const totalIncome = incomes.reduce((sum, i) => sum + i.jumlah, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.jumlah, 0);
  const netProfit = totalIncome - totalExpense;
  const marginPct = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
  const totalParticipantsQty = incomes.reduce((sum, i) => sum + (i.qty || 0), 0);
  const avgIncomePerPax = totalParticipantsQty > 0 ? totalIncome / totalParticipantsQty : 0;
  const avgExpensePerPax = totalParticipantsQty > 0 ? totalExpense / totalParticipantsQty : 0;

  // Expense Categories Grouping
  const expenseByCategory: Record<string, number> = {};
  expenses.forEach((e) => {
    const cat = e.kategori || 'Lainnya';
    expenseByCategory[cat] = (expenseByCategory[cat] || 0) + e.jumlah;
  });

  // Currency Formatter
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Helper Add Handlers
  const handleAddTujuan = () => {
    if (!newTujuanInput.trim()) return;
    setTujuanList((prev) => [...prev, newTujuanInput.trim()]);
    setNewTujuanInput('');
  };

  const handleRemoveTujuan = (idx: number) => {
    setTujuanList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddTeamMember = () => {
    if (!newTeamNama.trim() || !newTeamPeran.trim()) return;
    setTeamMembers((prev) => [
      ...prev,
      { id: `tm-${Date.now()}`, nama: newTeamNama.trim(), peran: newTeamPeran.trim() },
    ]);
    setNewTeamNama('');
    setNewTeamPeran('');
  };

  const handleAddAgenda = () => {
    if (!newAgendaDetail.trim()) return;
    setAgendaItems((prev) => [
      ...prev,
      {
        id: `ag-${Date.now()}`,
        hari_ke: newAgendaHari,
        tanggal: newAgendaTgl,
        agenda: newAgendaDetail.trim(),
      },
    ]);
    setNewAgendaDetail('');
  };

  const handleAddEvaluation = () => {
    if (!newEvalTemuan.trim()) return;
    setEvaluationPoints((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        finance_event_id: event.id,
        kategori: newEvalCat,
        temuan: newEvalTemuan.trim(),
        prioritas: newEvalPrioritas,
      },
    ]);
    setNewEvalTemuan('');
  };

  const handleAddAction = () => {
    if (!newActAksi.trim() || !newActPic.trim()) return;
    setActionItems((prev) => [
      ...prev,
      {
        id: `act-${Date.now()}`,
        finance_event_id: event.id,
        aksi: newActAksi.trim(),
        pic_usulan: newActPic.trim(),
        target_waktu: newActTarget.trim() || 'Batch Mendatang',
        prioritas: newActPrioritas,
      },
    ]);
    setNewActAksi('');
    setNewActPic('');
    setNewActTarget('');
  };

  // Auto-Suggest Agenda from Class Materials if available
  const handleAutoSuggestAgenda = () => {
    const relatedClass = classes.find((c) => c.id === event.class_id);
    if (!relatedClass || !relatedClass.materi || relatedClass.materi.length === 0) {
      alert('Tidak ada materi terkait yang ditemukan untuk kelas ini.');
      return;
    }

    const generated: AgendaItem[] = relatedClass.materi.map((mat, idx) => ({
      id: `ag-auto-${idx}`,
      hari_ke: idx + 1,
      tanggal: event.tanggal_mulai,
      agenda: `Materi Sesi ${mat.urutan}: ${mat.judul} - ${mat.deskripsi}`,
    }));

    setAgendaItems(generated);
  };

  // Simulated Export Triggers
  const handleSimulatedExportPDF = () => {
    setActiveTab('preview');
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const handleSimulatedExportWord = () => {
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Export HTML To Doc</title></head><body>
      <h1>Laporan Pertanggungjawaban (LPJ): ${event.nama_acara}</h1>
      <h2>1. Informasi Umum</h2>
      <p>Penyelenggara: ${penyelenggara}</p>
      <p>Penyusun Laporan: ${penyusun}</p>
      <p>Lokasi: ${lokasi}</p>
      <p>Tanggal: ${event.tanggal_mulai} - ${event.tanggal_selesai}</p>
      
      <h2>2. Latar Belakang</h2>
      <p>${latarBelakang}</p>
      
      <h2>3. Tujuan Kegiatan</h2>
      <ul>
        ${tujuanList.map(t => `<li>${t}</li>`).join('')}
      </ul>
      
      <h2>4. Sasaran Peserta</h2>
      <p>${sasaranPeserta}</p>
      
      <h2>5. Ringkasan Keuangan</h2>
      <p>Total Pemasukan: ${formatRupiah(totalIncome)}</p>
      <p>Total Pengeluaran: ${formatRupiah(totalExpense)}</p>
      <p>Laba Bersih: ${formatRupiah(netProfit)}</p>
      </body></html>
    `;
    
    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LPJ_${event.nama_acara.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Save changes to event object
  const handleSaveAllChanges = () => {
    const updated: FinanceEvent = {
      ...event,
      lokasi_kegiatan: lokasi,
      penyelenggara,
      penyusun_laporan: penyusun,
      latar_belakang: latarBelakang,
      sasaran_peserta: sasaranPeserta,
      tujuan_kegiatan: tujuanList,
      tanggal_pembuatan_lpj: tanggalPembuatanLpj,
    };
    onUpdateEvent(updated);
    alert('Seluruh parameter LPJ berhasil disimpan ke sistem!');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* HEADER CONTROLS BANNER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl print:hidden">
        <div>
          <button
            onClick={onBack}
            className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← Kembali ke Detail Acara Keuangan</span>
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>Generator Laporan Pertanggungjawaban (LPJ) Formal</span>
          </div>

          <h2 className="text-2xl font-black text-white">
            Dokumen LPJ: {event.nama_acara}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Otomatisasi penyusunan draft LPJ resmi berdasarkan realisasi finansial, evaluasi acara, dan tindak lanjut.
          </p>
        </div>

        {/* Tab Toggle & Export Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="bg-slate-950 p-1 border border-slate-800 rounded-xl flex items-center gap-1">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Form Data LPJ</span>
            </button>

            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview LPJ Formal</span>
            </button>
          </div>

          <button
            onClick={handleSimulatedExportPDF}
            className="px-3.5 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/40 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={handleSimulatedExportWord}
            className="px-3.5 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Word</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400" />
            <span>Cetak Halaman</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: EDITOR FORM (INPUT PARAMETER LPJ) */}
      {activeTab === 'editor' && (
        <div className="space-y-6 print:hidden">
          {/* Section 1: Informasi Dasar LPJ */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <Building className="w-5 h-5 text-amber-400" />
              <span>1. Informasi Umum & Identitas Pelaksanaan</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Penyelenggara Kegiatan
                </label>
                <input
                  type="text"
                  value={penyelenggara}
                  onChange={(e) => setPenyelenggara(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Penyusun Laporan LPJ
                </label>
                <input
                  type="text"
                  value={penyusun}
                  onChange={(e) => setPenyusun(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Lokasi Pelaksanaan Kegiatan
                </label>
                <input
                  type="text"
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Sasaran Peserta
                </label>
                <input
                  type="text"
                  value={sasaranPeserta}
                  onChange={(e) => setSasaranPeserta(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Tanggal Pembuatan LPJ
                </label>
                <input
                  type="date"
                  value={tanggalPembuatanLpj}
                  onChange={(e) => setTanggalPembuatanLpj(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 font-bold block mb-1 text-xs">
                Latar Belakang Kegiatan (Deskripsi Singkat)
              </label>
              <textarea
                rows={3}
                value={latarBelakang}
                onChange={(e) => setLatarBelakang(e.target.value)}
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs leading-relaxed"
              />
            </div>

            {/* Tujuan Kegiatan List */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <label className="text-slate-400 font-bold block text-xs">
                Tujuan Kegiatan (Multi Poin)
              </label>
              <div className="space-y-2">
                {tujuanList.map((tuj, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800"
                  >
                    <span className="shrink-0 mr-2 text-slate-500 font-mono mt-1">{idx + 1}.</span>
                    <textarea
                      value={tuj}
                      onChange={(e) => {
                        const newList = [...tujuanList];
                        newList[idx] = e.target.value;
                        setTujuanList(newList);
                      }}
                      rows={2}
                      className="flex-1 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded text-white resize-none text-xs p-1"
                    />
                    <button
                      onClick={() => handleRemoveTujuan(idx)}
                      className="p-1 text-slate-500 hover:text-red-400 cursor-pointer ml-2 mt-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Tambah poin tujuan kegiatan..."
                  value={newTujuanInput}
                  onChange={(e) => setNewTujuanInput(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
                <button
                  onClick={handleAddTujuan}
                  className="px-3 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Tim Pelaksana & Agenda */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tim Pelaksana */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                <span>2. Tim Pelaksana Kegiatan</span>
              </h3>

              <div className="space-y-2 text-xs">
                {teamMembers.map((tm) => (
                  <div
                    key={tm.id}
                    className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800"
                  >
                    <div className="flex-1 mr-2 space-y-1">
                      <input
                        value={tm.nama}
                        onChange={(e) => setTeamMembers(prev => prev.map(t => t.id === tm.id ? { ...t, nama: e.target.value } : t))}
                        className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded font-bold text-white block p-1"
                      />
                      <input
                        value={tm.peran}
                        onChange={(e) => setTeamMembers(prev => prev.map(t => t.id === tm.id ? { ...t, peran: e.target.value } : t))}
                        className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded text-[11px] text-amber-400 font-mono p-1"
                      />
                    </div>
                    <button
                      onClick={() =>
                        setTeamMembers((prev) => prev.filter((t) => t.id !== tm.id))
                      }
                      className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
                <input
                  type="text"
                  placeholder="Nama Panitia"
                  value={newTeamNama}
                  onChange={(e) => setNewTeamNama(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
                <input
                  type="text"
                  placeholder="Peran (mis: Ketua Panitia)"
                  value={newTeamPeran}
                  onChange={(e) => setNewTeamPeran(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>
              <button
                onClick={handleAddTeamMember}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Anggota Tim</span>
              </button>
            </div>

            {/* Rangkaian Agenda */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-400" />
                  <span>3. Agenda Pelaksanaan</span>
                </h3>

                <button
                  onClick={handleAutoSuggestAgenda}
                  className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[10px] font-bold hover:bg-amber-500/30 transition-all cursor-pointer"
                >
                  ⚡ Auto-suggest dari Materi
                </button>
              </div>

              <div className="space-y-2 text-xs">
                {agendaItems.map((ag) => (
                  <div
                    key={ag.id}
                    className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1"
                  >
                    <div className="flex justify-between items-center text-[11px] font-mono text-amber-400 font-bold">
                      <div className="flex items-center gap-1">
                        <span>Hari ke-</span>
                        <input
                          type="number"
                          value={ag.hari_ke}
                          onChange={(e) => setAgendaItems(prev => prev.map(a => a.id === ag.id ? { ...a, hari_ke: Number(e.target.value) } : a))}
                          className="w-12 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded text-amber-400 p-0"
                        />
                        <span> (</span>
                        <input
                          type="date"
                          value={ag.tanggal}
                          onChange={(e) => setAgendaItems(prev => prev.map(a => a.id === ag.id ? { ...a, tanggal: e.target.value } : a))}
                          className="bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded text-amber-400 p-0"
                        />
                        <span>)</span>
                      </div>
                      <button
                        onClick={() =>
                          setAgendaItems((prev) => prev.filter((a) => a.id !== ag.id))
                        }
                        className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <textarea
                      value={ag.agenda}
                      onChange={(e) => setAgendaItems(prev => prev.map(a => a.id === ag.id ? { ...a, agenda: e.target.value } : a))}
                      rows={2}
                      className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded text-slate-300 text-xs p-1 resize-none mt-1"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="1"
                    placeholder="Hari ke-"
                    value={newAgendaHari}
                    onChange={(e) => setNewAgendaHari(Number(e.target.value))}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                  <input
                    type="date"
                    value={newAgendaTgl}
                    onChange={(e) => setNewAgendaTgl(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Rincian agenda kegiatan..."
                  value={newAgendaDetail}
                  onChange={(e) => setNewAgendaDetail(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
                <button
                  onClick={handleAddAgenda}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Baris Agenda</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Poin Evaluasi & Tindak Lanjut */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Form Poin Evaluasi */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <span>4. Poin Evaluasi Pelaksanaan ({evaluationPoints.length})</span>
              </h3>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {evaluationPoints.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs relative"
                  >
                    <div className="flex justify-between items-center pr-6">
                      <select
                        value={ev.kategori}
                        onChange={(e) => setEvaluationPoints(prev => prev.map(p => p.id === ev.id ? { ...p, kategori: e.target.value as EvaluationCategory } : p))}
                        className="font-bold text-amber-300 bg-amber-500/10 px-1 py-0.5 rounded text-[10px] border border-amber-500/20 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        {EVAL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <select
                        value={ev.prioritas}
                        onChange={(e) => setEvaluationPoints(prev => prev.map(p => p.id === ev.id ? { ...p, prioritas: e.target.value as PriorityLevel } : p))}
                        className={`text-[10px] uppercase font-bold px-1 py-0.5 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 ${
                          ev.prioritas === 'tinggi'
                            ? 'bg-red-500/20 text-red-300'
                            : ev.prioritas === 'sedang'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        <option value="tinggi">TINGGI</option>
                        <option value="sedang">SEDANG</option>
                        <option value="rendah">RENDAH</option>
                      </select>
                    </div>
                    <button
                      onClick={() => setEvaluationPoints(prev => prev.filter(p => p.id !== ev.id))}
                      className="absolute top-2 right-2 p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <textarea
                      value={ev.temuan}
                      onChange={(e) => setEvaluationPoints(prev => prev.map(p => p.id === ev.id ? { ...p, temuan: e.target.value } : p))}
                      rows={2}
                      className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded text-slate-300 p-1 resize-none"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newEvalCat}
                    onChange={(e) => setNewEvalCat(e.target.value as EvaluationCategory)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    {EVAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={newEvalPrioritas}
                    onChange={(e) => setNewEvalPrioritas(e.target.value as PriorityLevel)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="tinggi">Prioritas Tinggi</option>
                    <option value="sedang">Prioritas Sedang</option>
                    <option value="rendah">Prioritas Rendah</option>
                  </select>
                </div>

                <textarea
                  rows={2}
                  placeholder="Isikan temuan evaluasi..."
                  value={newEvalTemuan}
                  onChange={(e) => setNewEvalTemuan(e.target.value)}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />

                <button
                  onClick={handleAddEvaluation}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Poin Evaluasi</span>
                </button>
              </div>
            </div>

            {/* Form Action Items */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-amber-400" />
                <span>5. Rencana Tindak Lanjut ({actionItems.length})</span>
              </h3>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {actionItems.map((act) => (
                  <div
                    key={act.id}
                    className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs relative"
                  >
                    <button
                      onClick={() => setActionItems(prev => prev.filter(a => a.id !== act.id))}
                      className="absolute top-2 right-2 p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <textarea
                      value={act.aksi}
                      onChange={(e) => setActionItems(prev => prev.map(a => a.id === act.id ? { ...a, aksi: e.target.value } : a))}
                      rows={2}
                      className="w-full pr-6 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded text-white font-medium p-1 resize-none"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1 gap-2">
                      <div className="flex items-center flex-1">
                        <span className="shrink-0">PIC: </span>
                        <input
                          value={act.pic_usulan}
                          onChange={(e) => setActionItems(prev => prev.map(a => a.id === act.id ? { ...a, pic_usulan: e.target.value } : a))}
                          className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded px-1"
                        />
                      </div>
                      <div className="flex items-center flex-1">
                        <span className="shrink-0">Target: </span>
                        <input
                          value={act.target_waktu}
                          onChange={(e) => setActionItems(prev => prev.map(a => a.id === act.id ? { ...a, target_waktu: e.target.value } : a))}
                          className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-amber-500/50 rounded px-1"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                <textarea
                  rows={2}
                  placeholder="Rencana aksi usulan perbaikan..."
                  value={newActAksi}
                  onChange={(e) => setNewActAksi(e.target.value)}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="PIC Usulan"
                    value={newActPic}
                    onChange={(e) => setNewActPic(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />

                  <input
                    type="text"
                    placeholder="Target Waktu"
                    value={newActTarget}
                    onChange={(e) => setNewActTarget(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />

                  <select
                    value={newActPrioritas}
                    onChange={(e) => setNewActPrioritas(e.target.value as PriorityLevel)}
                    className="px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="tinggi">Tinggi</option>
                    <option value="sedang">Sedang</option>
                    <option value="rendah">Rendah</option>
                  </select>
                </div>

                <button
                  onClick={handleAddAction}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Rencana Aksi</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleSaveAllChanges}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-xl cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Simpan Parameter & Buka Preview LPJ</span>
            </button>
          </div>
        </div>
      )}

      {/* VIEW 2: PREVIEW DOKUMEN LPJ FORMAL (PAPER A4 DESIGN WITH SERIF TYPOGRAPHY) */}
      {(activeTab === 'preview' || activeTab === 'editor') && (
        <div
          className={`${
            activeTab === 'editor' ? 'hidden print:block' : 'block'
          } max-w-4xl mx-auto bg-white text-slate-900 rounded-2xl shadow-2xl p-10 md:p-16 border border-slate-200 font-serif leading-relaxed text-sm space-y-10 print:p-0 print:shadow-none print:border-none`}
          style={{ fontFamily: "Georgia, Cambria, 'Times New Roman', Times, serif" }}
        >
          {/* KOP SURAT YAYASAN */}
          <div className="border-b-4 border-double border-slate-900 pb-6 text-center space-y-3 relative">
            {/* Watermark Logo in Header */}
            <div className="flex items-center justify-center gap-4">
              <img
                src="/logo_sms_new.png"
                alt="Logo SMS Official"
                className="w-16 h-16 object-contain filter drop-shadow-md shrink-0"
              />
              <div className="text-center sm:text-left">
                <div className="text-xs font-sans uppercase tracking-widest text-slate-600 font-extrabold">
                  PROGRAM SEKOLAH MENGELOLA SEKOLAH (SMS)
                </div>
                <h1 className="text-xl sm:text-2xl font-black uppercase text-slate-950 tracking-tight font-sans">
                  LAPORAN PERTANGGUNGJAWABAN (LPJ) KEGIATAN
                </h1>
                <div className="text-sm font-semibold text-[#9E562A] font-sans">
                  {event.nama_acara}
                </div>
                <div className="text-xs text-slate-600 font-sans mt-0.5">
                  {penyelenggara} | Lokasi: {lokasi}
                </div>
              </div>
            </div>
          </div>

          {/* RINGKASAN EKSEKUTIF */}
          <div className="bg-slate-50 border-l-4 border-amber-600 p-5 rounded-r-xl space-y-2">
            <h3 className="text-xs font-sans font-black uppercase tracking-wider text-amber-900">
              Ringkasan Eksekutif (Executive Summary)
            </h3>
            <p className="text-xs text-slate-800 leading-relaxed text-justify">
              Pelaksanaan kegiatan <strong>&quot;{event.nama_acara}&quot;</strong> telah diselenggarakan secara resmi pada tanggal <strong>{event.tanggal_mulai}</strong> sampai dengan <strong>{event.tanggal_selesai}</strong> berlokasi di <strong>{lokasi}</strong>. Kegiatan ini diikuti oleh total <strong>{totalParticipantsQty} peserta</strong> terdaftar. Secara finansial, kegiatan mencatatkan total penerimaan pemasukan sebesar <strong>{formatRupiah(totalIncome)}</strong> dan total pengeluaran operasional sebesar <strong>{formatRupiah(totalExpense)}</strong>, sehingga menghasilkan <strong>{netProfit >= 0 ? 'laba bersih' : 'defisit'}</strong> sebesar <strong>{formatRupiah(netProfit)}</strong> dengan margin keuntungan <strong>{marginPct.toFixed(1)}%</strong>. Dalam pelaksanaan kegiatan, panitia telah mencatat <strong>{evaluationPoints.length} poin evaluasi kunci</strong> serta menyusun <strong>{actionItems.length} rencana tindakan perbaikan</strong> untuk meningkatkan mutu pelaksanaan batch mendatang.
            </p>
          </div>

          {/* BAB I PENDAHULUAN */}
          <div className="space-y-4">
            <h2 className="text-base font-black uppercase font-sans border-b border-slate-300 pb-1 text-slate-900">
              BAB I PENDAHULUAN
            </h2>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">1.1 Latar Belakang</h3>
              <p className="text-slate-800 text-justify leading-relaxed">
                {latarBelakang}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">1.2 Tujuan Kegiatan</h3>
              <ul className="list-disc pl-6 space-y-1 text-slate-800">
                {tujuanList.map((tuj, idx) => (
                  <li key={idx}>{tuj}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">1.3 Sasaran Peserta</h3>
              <p className="text-slate-800 leading-relaxed">{sasaranPeserta}</p>
            </div>
          </div>

          {/* BAB II PELAKSANAAN KEGIATAN */}
          <div className="space-y-4">
            <h2 className="text-base font-black uppercase font-sans border-b border-slate-300 pb-1 text-slate-900">
              BAB II PELAKSANAAN KEGIATAN
            </h2>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">2.1 Waktu & Tempat Pelaksanaan</h3>
              <table className="w-full text-xs font-sans border border-slate-300">
                <tbody>
                  <tr className="border-b border-slate-300">
                    <td className="p-2 font-bold bg-slate-100 w-1/3">Tanggal Pelaksanaan</td>
                    <td className="p-2">{event.tanggal_mulai} s.d. {event.tanggal_selesai}</td>
                  </tr>
                  <tr className="border-b border-slate-300">
                    <td className="p-2 font-bold bg-slate-100">Lokasi / Venue</td>
                    <td className="p-2">{lokasi}</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold bg-slate-100">Penyusun Laporan</td>
                    <td className="p-2">{penyusun}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">2.2 Tim Pelaksana Kegiatan</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2 w-10 text-center">No</th>
                    <th className="p-2">Nama Panitia / Trainer</th>
                    <th className="p-2">Peran & Tanggung Jawab</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {teamMembers.map((tm, idx) => (
                    <tr key={tm.id}>
                      <td className="p-2 text-center font-bold">{idx + 1}</td>
                      <td className="p-2 font-semibold">{tm.nama}</td>
                      <td className="p-2 text-slate-700">{tm.peran}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">2.3 Rangkaian Agenda Kegiatan</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2 w-20 text-center">Hari ke-</th>
                    <th className="p-2 w-28">Tanggal</th>
                    <th className="p-2">Rincian Agenda & Materi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {agendaItems.map((ag) => (
                    <tr key={ag.id}>
                      <td className="p-2 text-center font-bold">Hari {ag.hari_ke}</td>
                      <td className="p-2 font-mono">{ag.tanggal}</td>
                      <td className="p-2 text-slate-800">{ag.agenda}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* BAB III REALISASI KEUANGAN */}
          <div className="space-y-4">
            <h2 className="text-base font-black uppercase font-sans border-b border-slate-300 pb-1 text-slate-900">
              BAB III REALISASI KEUANGAN
            </h2>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">3.1 Ringkasan Laba / Rugi Acara</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2">Uraian Komponen</th>
                    <th className="p-2 text-right">Jumlah Nominal (Rp)</th>
                    <th className="p-2 text-center">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2 font-bold text-emerald-800">Total Pemasukan Pelatihan</td>
                    <td className="p-2 text-right font-bold font-mono text-emerald-700">
                      {formatRupiah(totalIncome)}
                    </td>
                    <td className="p-2 text-center text-slate-600">{incomes.length} Transaksi Terdaftar</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-slate-800">Total Pengeluaran Operasional</td>
                    <td className="p-2 text-right font-bold font-mono text-slate-700">
                      {formatRupiah(totalExpense)}
                    </td>
                    <td className="p-2 text-center text-slate-600">{expenses.length} Pos Biaya Terpakai</td>
                  </tr>
                  <tr className="bg-slate-100 font-black">
                    <td className="p-2 text-slate-900">Laba / Rugi Bersih (Net Profit)</td>
                    <td className={`p-2 text-right font-mono ${netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                      {formatRupiah(netProfit)}
                    </td>
                    <td className="p-2 text-center text-slate-900">
                      Margin: {marginPct.toFixed(1)}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Rincian Pemasukan */}
            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">3.2 Rincian Pemasukan Pendaftaran</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2 text-center w-8">No</th>
                    <th className="p-2">Jenis</th>
                    <th className="p-2">Nama Peserta / Lembaga</th>
                    <th className="p-2 text-center">Qty</th>
                    <th className="p-2 text-right">Harga Satuan</th>
                    <th className="p-2 text-right">Total (Rp)</th>
                    <th className="p-2 text-center">Bukti Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {incomes.map((inc, idx) => (
                    <tr key={inc.id}>
                      <td className="p-2 text-center">{idx + 1}</td>
                      <td className="p-2 font-semibold text-amber-800">{inc.jenis}</td>
                      <td className="p-2">{inc.nama}</td>
                      <td className="p-2 text-center font-bold">{inc.qty}</td>
                      <td className="p-2 text-right font-mono">{formatRupiah(inc.harga_satuan)}</td>
                      <td className="p-2 text-right font-mono font-bold">{formatRupiah(inc.jumlah)}</td>
                      <td className="p-2 text-center">
                        {inc.link_bukti ? (
                          <a
                            href={inc.link_bukti}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#C87A4B] font-bold underline text-[11px] hover:text-[#b06a3e]"
                          >
                            Lihat Bukti ↗
                          </a>
                        ) : (
                          <span className="text-slate-400 text-[10px] italic">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Rincian Pengeluaran Per Kategori */}
            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">3.3 Rekapitulasi Pengeluaran per Kategori</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2">Kategori Pengeluaran</th>
                    <th className="p-2 text-right">Nominal (Rp)</th>
                    <th className="p-2 text-right">Persentase (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono">
                  {Object.entries(expenseByCategory).map(([cat, amount]) => {
                    const pct = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
                    return (
                      <tr key={cat}>
                        <td className="p-2 font-sans font-medium text-slate-800">{cat}</td>
                        <td className="p-2 text-right">{formatRupiah(amount)}</td>
                        <td className="p-2 text-right font-bold text-amber-800">{pct.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Rincian Detail Item Pengeluaran Operasional */}
            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">3.4 Rincian Item Pengeluaran Operasional</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2 text-center w-8">No</th>
                    <th className="p-2">Kategori</th>
                    <th className="p-2">Nama Item / Deskripsi</th>
                    <th className="p-2 text-center">Qty</th>
                    <th className="p-2 text-right">Harga Satuan</th>
                    <th className="p-2 text-right">Total (Rp)</th>
                    <th className="p-2 text-center">Bukti Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {expenses.map((exp, idx) => (
                    <tr key={exp.id}>
                      <td className="p-2 text-center">{idx + 1}</td>
                      <td className="p-2 font-semibold text-slate-700">{exp.kategori}</td>
                      <td className="p-2">{exp.nama_item}</td>
                      <td className="p-2 text-center font-bold">{exp.qty}</td>
                      <td className="p-2 text-right font-mono">{formatRupiah(exp.harga_satuan)}</td>
                      <td className="p-2 text-right font-mono font-bold">{formatRupiah(exp.jumlah)}</td>
                      <td className="p-2 text-center font-mono">
                        {exp.link_bukti ? (
                          <a
                            href={exp.link_bukti}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#C87A4B] font-bold underline text-[11px] hover:text-[#b06a3e]"
                          >
                            Lihat Bukti ↗
                          </a>
                        ) : (
                          <span className="text-slate-400 text-[10px] italic">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Analisis Efisiensi Keuangan */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-300 font-sans text-xs space-y-1">
              <div className="font-bold uppercase text-[11px] text-slate-900">3.5 Analisis Efisiensi Biaya Per Peserta</div>
              <div className="grid grid-cols-3 gap-2 pt-1 font-mono">
                <div>
                  <span className="text-[10px] text-slate-600 font-sans block">Total Peserta:</span>
                  <span className="font-bold text-slate-900">{totalParticipantsQty} Pax</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-600 font-sans block">Rata-rata Revenue / Pax:</span>
                  <span className="font-bold text-emerald-700">{formatRupiah(avgIncomePerPax)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-600 font-sans block">Rata-rata Cost / Pax:</span>
                  <span className="font-bold text-slate-800">{formatRupiah(avgExpensePerPax)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* BAB IV EVALUASI DAN HASIL */}
          <div className="space-y-4">
            <h2 className="text-base font-black uppercase font-sans border-b border-slate-300 pb-1 text-slate-900">
              BAB IV EVALUASI DAN HASIL
            </h2>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">4.1 Ringkasan Poin Evaluasi Kunci</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2 w-8 text-center">No</th>
                    <th className="p-2">Kategori</th>
                    <th className="p-2">Temuan & Catatan Evaluasi</th>
                    <th className="p-2 text-center w-20">Prioritas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {evaluationPoints.map((ev, idx) => (
                    <tr key={ev.id}>
                      <td className="p-2 text-center font-bold">{idx + 1}</td>
                      <td className="p-2 font-bold text-amber-800">{ev.kategori}</td>
                      <td className="p-2 text-slate-800">{ev.temuan}</td>
                      <td className="p-2 text-center font-bold uppercase text-[10px]">
                        {ev.prioritas}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">4.2 Rencana Tindak Lanjut (Action Items)</h3>
              <table className="w-full text-xs font-sans border border-slate-300 text-left">
                <thead className="bg-slate-100 font-bold uppercase text-[10px] border-b border-slate-300">
                  <tr>
                    <th className="p-2 w-8 text-center">No</th>
                    <th className="p-2">Aksi Perbaikan Usulan</th>
                    <th className="p-2">PIC Usulan</th>
                    <th className="p-2">Target Waktu</th>
                    <th className="p-2 text-center w-20">Prioritas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {actionItems.map((act, idx) => (
                    <tr key={act.id}>
                      <td className="p-2 text-center font-bold">{idx + 1}</td>
                      <td className="p-2 font-medium text-slate-900">{act.aksi}</td>
                      <td className="p-2 text-slate-700">{act.pic_usulan}</td>
                      <td className="p-2 font-mono text-slate-700">{act.target_waktu}</td>
                      <td className="p-2 text-center font-bold uppercase text-[10px]">
                        {act.prioritas}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* BAB V PENUTUP */}
          <div className="space-y-4">
            <h2 className="text-base font-black uppercase font-sans border-b border-slate-300 pb-1 text-slate-900">
              BAB V PENUTUP
            </h2>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">5.1 Kesimpulan</h3>
              <p className="text-slate-800 text-justify leading-relaxed">
                Pelaksanaan <strong>&quot;{event.nama_acara}&quot;</strong> telah berjalan dengan lancar dan mencapai sasaran kompetensi yang diharapkan. Seluruh kewajiban finansial dan akomodasi operasional telah diselesaikan dengan akuntabel dan menghasilkan saldo laba sebesar <strong>{formatRupiah(netProfit)}</strong>.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">5.2 Rekomendasi Utama</h3>
              <ul className="list-disc pl-6 space-y-1 text-slate-800">
                {actionItems
                  .filter((a) => a.prioritas === 'tinggi')
                  .map((act, idx) => (
                    <li key={idx}>
                      <strong>[Prioritas Tinggi]</strong> {act.aksi} (PIC: {act.pic_usulan})
                    </li>
                  ))}
                {actionItems.filter((a) => a.prioritas === 'tinggi').length === 0 && (
                  <li>Seluruh rekomendasi pelaksanaan telah dijadwalkan secara rutin.</li>
                )}
              </ul>
            </div>
          </div>

          {/* HALAMAN PENGESAHAN & TANDA TANGAN */}
          <div className="pt-8 border-t border-slate-300 font-sans text-xs space-y-6">
            <div className="text-right text-slate-700">
              Surakarta/Pamulang, {tanggalPembuatanLpj}
            </div>

            <div className="grid grid-cols-2 gap-8 text-center pt-2">
              <div className="space-y-16">
                <div>
                  <span className="text-slate-600 block">Dibuat & Disusun oleh,</span>
                  <span className="font-bold text-slate-900">Penyusun Laporan LPJ</span>
                </div>
                <div>
                  <div className="font-bold text-slate-900 underline">{penyusun}</div>
                  <div className="text-[11px] text-slate-600">Tim Admin SMS IDN</div>
                </div>
              </div>

              <div className="space-y-16">
                <div>
                  <span className="text-slate-600 block">Mengetahui & Menyetujui,</span>
                  <span className="font-bold text-slate-900">Direktur SMS</span>
                </div>
                <div>
                  <div className="font-bold text-slate-900 underline">Ust. Dedi Gunawan</div>
                  <div className="text-[11px] text-slate-600">Pembina Program SMS IDN</div>
                </div>
              </div>
            </div>
          </div>

          {/* WATERMARK FOOTER DOKUMEN RESMI */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-[11px] font-sans text-slate-500">
            <div className="flex items-center gap-2">
              <img src="/logo_sms_new.png" alt="Logo SMS" className="w-5 h-5 object-contain opacity-70" />
              <span className="font-semibold text-slate-700">Dokumen Resmi LPJ — Sekolah Mengelola Sekolah (SMS IDN)</span>
            </div>
            <div className="font-mono text-[10px]">
              ID LPJ: LPJ-{event.id.toUpperCase()} &bull; Terverifikasi
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  FinanceEvent,
  IncomeItem,
  ExpenseItem,
  ClassItem,
  BatchItem,
  FinanceEventStatus,
  IncomePaymentMethod,
} from '../../types';
import { api } from '../../api';
import { GeneratorLPJ } from './GeneratorLPJ';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  ArrowLeft,
  Calendar,
  Layers,
  Edit2,
  Trash2,
  Check,
  X,
  PieChart as PieChartIcon,
  BarChart3,
  CreditCard,
  Building,
  Users,
  FileSpreadsheet,
  FileText,
  Save,
  HelpCircle,
  Tag,
  Percent,
  Calculator,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileCheck,
  ExternalLink,
  Link2,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

interface ModulKeuanganProps {
  classes: ClassItem[];
  batches: BatchItem[];
}

const CATEGORY_COLOR_PALETTE: Record<string, string> = {
  'Sekolah Mitra/Fasilitator': '#f59e0b', // amber
  'Akomodasi': '#3b82f6', // blue
  'Makan': '#10b981', // emerald
  'Transport': '#8b5cf6', // purple
  'Operasional': '#ec4899', // pink
  'Fasilitas': '#06b6d4', // cyan
  'Fee Guide': '#eab308', // yellow
  'Lainnya': '#64748b', // slate
};

const EXPENSE_CATEGORIES = [
  'Sekolah Mitra/Fasilitator',
  'Akomodasi',
  'Makan',
  'Transport',
  'Operasional',
  'Fasilitas',
  'Fee Guide',
  'Lainnya',
];

const INCOME_TYPES = [
  'SMS',
  'SMS AI',
  'SMS IT',
  'SMS Kepsek',
  'SMS Manajemen',
  'Edutrip',
  'In-House Training',
  'Sponsor',
  'Lainnya',
];

export const ModulKeuangan: React.FC<ModulKeuanganProps> = ({
  classes,
  batches,
}) => {
    const [events, setEvents] = useState<FinanceEvent[]>([]);
  const [incomes, setIncomes] = useState<IncomeItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);

  useEffect(() => {
    async function loadFinanceData() {
      try {
        const [evData, inData, exData] = await Promise.all([
          api.get<FinanceEvent[]>('/api/finance_events'),
          api.get<IncomeItem[]>('/api/income_items'),
          api.get<ExpenseItem[]>('/api/expense_items')
        ]);
        setEvents(evData);
        setIncomes(inData);
        setExpenses(exData);
      } catch (e) {
        console.error(e);
      }
    }
    loadFinanceData();
  }, []);

  // Selected Active Event View (null = list of all events, eventId = detail view)
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income');
  const [isLpjMode, setIsLpjMode] = useState<boolean>(false);

  // Modal State for New Finance Event
  const [isNewEventModalOpen, setIsNewEventModalOpen] = useState<boolean>(false);
  const [newEventNama, setNewEventNama] = useState<string>('');
  const [newEventClassId, setNewEventClassId] = useState<string>('');
  const [newEventBatchId, setNewEventBatchId] = useState<string>('');
  const [newEventMulai, setNewEventMulai] = useState<string>('');
  const [newEventSelesai, setNewEventSelesai] = useState<string>('');
  const [newEventStatus, setNewEventStatus] = useState<FinanceEventStatus>('rencana');

  // Inline Editing States for Income
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [editIncomeForm, setEditIncomeForm] = useState<Partial<IncomeItem>>({});

  // Inline Editing States for Expense
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [editExpenseForm, setEditExpenseForm] = useState<Partial<ExpenseItem>>({});

  // State for Google Drive proof link modal
  const [driveModalState, setDriveModalState] = useState<{
    isOpen: boolean;
    type: 'income' | 'expense';
    itemId: string;
    itemNama: string;
    currentLink: string;
  }>({
    isOpen: false,
    type: 'income',
    itemId: '',
    itemNama: '',
    currentLink: '',
  });
  const [driveModalUrl, setDriveModalUrl] = useState<string>('');

  const isGoogleDriveUrl = (url: string) => {
    if (!url || !url.trim()) return true;
    const lower = url.trim().toLowerCase();
    return lower.startsWith('https://drive.google.com') || lower.startsWith('https://docs.google.com');
  };

  const openDriveModal = (
    type: 'income' | 'expense',
    itemId: string,
    itemNama: string,
    currentLink: string = ''
  ) => {
    setDriveModalState({
      isOpen: true,
      type,
      itemId,
      itemNama,
      currentLink: currentLink || '',
    });
    setDriveModalUrl(currentLink || '');
  };

  const handleSaveDriveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const { type, itemId } = driveModalState;
    const newLink = driveModalUrl.trim();

    if (type === 'income') {
        await api.put(`/api/income_items/${itemId}`, { ...(incomes.find(i=>i.id===itemId)), link_bukti: '' });
      await api.put(`/api/income_items/${itemId}`, { ...(incomes.find(i=>i.id===itemId)), link_bukti: newLink });
      setIncomes((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, link_bukti: newLink } : i))
      );
    } else {
      await api.put(`/api/expense_items/${itemId}`, { ...(expenses.find(e=>e.id===itemId)), link_bukti: newLink });
      setExpenses((prev) =>
        prev.map((ex) => (ex.id === itemId ? { ...ex, link_bukti: newLink } : ex))
      );
    }

    setDriveModalState({ ...driveModalState, isOpen: false });
  };

  const handleRemoveDriveLink = async (type: 'income' | 'expense', itemId: string) => {
    if (confirm('Hapus link bukti nota/kwitansi ini?')) {
      if (type === 'income') {
        setIncomes((prev) =>
          prev.map((i) => (i.id === itemId ? { ...i, link_bukti: '' } : i))
        );
      } else {
        await api.put(`/api/expense_items/${itemId}`, { ...(expenses.find(e=>e.id===itemId)), link_bukti: '' });
        setExpenses((prev) =>
          prev.map((ex) => (ex.id === itemId ? { ...ex, link_bukti: '' } : ex))
        );
      }
    }
  };

  // State for quick adding new income / expense row
  const [isAddingIncome, setIsAddingIncome] = useState<boolean>(false);
  const [newIncomeForm, setNewIncomeForm] = useState<{
    jenis: string;
    nama: string;
    qty: number;
    harga_satuan: number;
    metode: IncomePaymentMethod;
    keterangan: string;
    link_bukti: string;
  }>({
    jenis: 'SMS',
    nama: '',
    qty: 1,
    harga_satuan: 4000000,
    metode: 'TF',
    keterangan: '',
    link_bukti: '',
  });

  const [isAddingExpense, setIsAddingExpense] = useState<boolean>(false);
  const [newExpenseForm, setNewExpenseForm] = useState<{
    kategori: string;
    nama_item: string;
    qty: number;
    harga_satuan: number;
    keterangan: string;
    link_bukti: string;
  }>({
    kategori: 'Akomodasi',
    nama_item: '',
    qty: 1,
    harga_satuan: 1000000,
    keterangan: '',
    link_bukti: '',
  });

  // Currency Helper
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Helper calculations for an event
  const calculateEventFinance = (eventId: string) => {
    const eventIncomes = incomes.filter((i) => i.finance_event_id === eventId);
    const eventExpenses = expenses.filter((e) => e.finance_event_id === eventId);

    const totalIncome = eventIncomes.reduce((sum, i) => sum + i.jumlah, 0);
    const totalExpense = eventExpenses.reduce((sum, e) => sum + e.jumlah, 0);
    const netProfit = totalIncome - totalExpense;
    const marginPct = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    // Total Peserta (Sum of Qty of income items)
    const totalParticipantsQty = eventIncomes.reduce((sum, i) => sum + (i.qty || 0), 0);
    const avgIncomePerParticipant =
      totalParticipantsQty > 0 ? totalIncome / totalParticipantsQty : 0;
    const avgCostPerParticipant =
      totalParticipantsQty > 0 ? totalExpense / totalParticipantsQty : 0;

    // Count items with valid proof link
    const incomesWithProof = eventIncomes.filter((i) => !!i.link_bukti?.trim()).length;
    const expensesWithProof = eventExpenses.filter((e) => !!e.link_bukti?.trim()).length;
    const totalWithProof = incomesWithProof + expensesWithProof;
    const totalItemsCount = eventIncomes.length + eventExpenses.length;

    return {
      totalIncome,
      totalExpense,
      netProfit,
      marginPct,
      totalParticipantsQty,
      avgIncomePerParticipant,
      avgCostPerParticipant,
      eventIncomes,
      eventExpenses,
      incomesWithProof,
      expensesWithProof,
      totalWithProof,
      totalItemsCount,
    };
  };

  // Handler Create New Event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventNama.trim()) return;

    const newEv: FinanceEvent = {
      id: `fe-${Date.now()}`,
      nama_acara: newEventNama.trim(),
      class_id: newEventClassId || null,
      batch_id: newEventBatchId || null,
      tanggal_mulai: newEventMulai || new Date().toISOString().split('T')[0],
      tanggal_selesai: newEventSelesai || new Date().toISOString().split('T')[0],
      status: newEventStatus,
    };

    await api.post('/api/finance_events', newEv); setEvents((prev) => [newEv, ...prev]);
    setIsNewEventModalOpen(false);

    // Reset form
    setNewEventNama('');
    setNewEventClassId('');
    setNewEventBatchId('');
    setNewEventMulai('');
    setNewEventSelesai('');
    setNewEventStatus('rencana');

    // Open detail page directly for the new event
    setActiveEventId(newEv.id);
  };

  // Handler Delete Event
  const handleDeleteEvent = async (eventId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Hapus acara keuangan ini dan seluruh catatan RAB-nya?')) {
      await api.delete(`/api/finance_events/${eventId}`);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      setIncomes((prev) => prev.filter((inc) => inc.finance_event_id !== eventId));
      setExpenses((prev) => prev.filter((exp) => exp.finance_event_id !== eventId));
      if (activeEventId === eventId) {
        setActiveEventId(null);
      }
    }
  };

  // Handler Add Income Item
  const handleAddIncomeItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEventId || !newIncomeForm.nama.trim()) return;

    const currentIncomes = incomes.filter((i) => i.finance_event_id === activeEventId);
    const nextNoUrut = currentIncomes.length + 1;

    const newItem: IncomeItem = {
      id: `inc-${Date.now()}`,
      finance_event_id: activeEventId,
      no_urut: nextNoUrut,
      jenis: newIncomeForm.jenis,
      nama: newIncomeForm.nama.trim(),
      qty: Number(newIncomeForm.qty) || 1,
      harga_satuan: Number(newIncomeForm.harga_satuan) || 0,
      jumlah: (Number(newIncomeForm.qty) || 1) * (Number(newIncomeForm.harga_satuan) || 0),
      metode: newIncomeForm.metode,
      keterangan: newIncomeForm.keterangan.trim(),
      link_bukti: newIncomeForm.link_bukti.trim(),
    };

    await api.post('/api/income_items', newItem); setIncomes((prev) => [...prev, newItem]);
    setIsAddingIncome(false);
    setNewIncomeForm({
      jenis: 'SMS',
      nama: '',
      qty: 1,
      harga_satuan: 4000000,
      metode: 'TF',
      keterangan: '',
      link_bukti: '',
    });
  };

  // Save Inline Edit Income
  const handleSaveIncomeEdit = async (id: string) => {
    const target = incomes.find(i => i.id === id);
    if(target) {
      const updatedQty = editIncomeForm.qty !== undefined ? Number(editIncomeForm.qty) : target.qty;
      const updatedHarga = editIncomeForm.harga_satuan !== undefined ? Number(editIncomeForm.harga_satuan) : target.harga_satuan;
      const updatedItem = { ...target, ...editIncomeForm, qty: updatedQty, harga_satuan: updatedHarga, jumlah: updatedQty * updatedHarga };
      await api.put(`/api/income_items/${id}`, updatedItem);
    }
    setIncomes((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          const updatedQty =
            editIncomeForm.qty !== undefined ? Number(editIncomeForm.qty) : i.qty;
          const updatedHarga =
            editIncomeForm.harga_satuan !== undefined
              ? Number(editIncomeForm.harga_satuan)
              : i.harga_satuan;

          return {
            ...i,
            ...editIncomeForm,
            qty: updatedQty,
            harga_satuan: updatedHarga,
            jumlah: updatedQty * updatedHarga,
          };
        }
        return i;
      })
    );
    setEditingIncomeId(null);
    setEditIncomeForm({});
  };

  // Delete Income Item
  const handleDeleteIncomeItem = async (id: string) => {
    if (confirm('Hapus baris pemasukan ini?')) {
      await api.delete(`/api/income_items/${id}`);
      setIncomes((prev) => prev.filter((i) => i.id !== id));
    }
  };

  // Handler Add Expense Item
  const handleAddExpenseItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEventId || !newExpenseForm.nama_item.trim()) return;

    const currentExpenses = expenses.filter((e) => e.finance_event_id === activeEventId);
    const nextNoUrut = currentExpenses.length + 1;

    const newItem: ExpenseItem = {
      id: `exp-${Date.now()}`,
      finance_event_id: activeEventId,
      no_urut: nextNoUrut,
      kategori: newExpenseForm.kategori,
      nama_item: newExpenseForm.nama_item.trim(),
      qty: Number(newExpenseForm.qty) || 1,
      harga_satuan: Number(newExpenseForm.harga_satuan) || 0,
      jumlah: (Number(newExpenseForm.qty) || 1) * (Number(newExpenseForm.harga_satuan) || 0),
      keterangan: newExpenseForm.keterangan.trim(),
      link_bukti: newExpenseForm.link_bukti.trim(),
    };

    await api.post('/api/expense_items', newItem); setExpenses((prev) => [...prev, newItem]);
    setIsAddingExpense(false);
    setNewExpenseForm({
      kategori: 'Akomodasi',
      nama_item: '',
      qty: 1,
      harga_satuan: 1000000,
      keterangan: '',
      link_bukti: '',
    });
  };

  // Save Inline Edit Expense
  const handleSaveExpenseEdit = async (id: string) => {
    const target = expenses.find(e => e.id === id);
    if(target) {
      const updatedQty = editExpenseForm.qty !== undefined ? Number(editExpenseForm.qty) : target.qty;
      const updatedHarga = editExpenseForm.harga_satuan !== undefined ? Number(editExpenseForm.harga_satuan) : target.harga_satuan;
      const updatedItem = { ...target, ...editExpenseForm, qty: updatedQty, harga_satuan: updatedHarga, jumlah: updatedQty * updatedHarga };
      await api.put(`/api/expense_items/${id}`, updatedItem);
    }
    setExpenses((prev) =>
      prev.map((e) => {
        if (e.id === id) {
          const updatedQty =
            editExpenseForm.qty !== undefined ? Number(editExpenseForm.qty) : e.qty;
          const updatedHarga =
            editExpenseForm.harga_satuan !== undefined
              ? Number(editExpenseForm.harga_satuan)
              : e.harga_satuan;

          return {
            ...e,
            ...editExpenseForm,
            qty: updatedQty,
            harga_satuan: updatedHarga,
            jumlah: updatedQty * updatedHarga,
          };
        }
        return e;
      })
    );
    setEditingExpenseId(null);
    setEditExpenseForm({});
  };

  // Delete Expense Item
  const handleDeleteExpenseItem = async (id: string) => {
    if (confirm('Hapus baris pengeluaran ini?')) {
      await api.delete(`/api/expense_items/${id}`);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    }
  };

  // Active Selected Event Object
  const currentEvent = events.find((ev) => ev.id === activeEventId);
  const currentCalc = activeEventId ? calculateEventFinance(activeEventId) : null;

  // Expense Category Breakdown Data for Recharts
  const getExpenseCategoryBreakdown = () => {
    if (!currentCalc) return [];
    const catMap: Record<string, number> = {};

    currentCalc.eventExpenses.forEach((exp) => {
      const cat = exp.kategori || 'Lainnya';
      catMap[cat] = (catMap[cat] || 0) + exp.jumlah;
    });

    return Object.entries(catMap).map(([name, value]) => ({
      name,
      value,
      percentage:
        currentCalc.totalExpense > 0
          ? ((value / currentCalc.totalExpense) * 100).toFixed(1)
          : '0',
    }));
  };

  const categoryBreakdownData = getExpenseCategoryBreakdown();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. LIST OVERVIEW ALL FINANCE EVENTS (When activeEventId === null) */}
      {!activeEventId && (
        <>
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-2">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Rencana Anggaran Biaya (RAB) & Cashflow Pelatihan</span>
              </div>
              <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
                <DollarSign className="w-7 h-7 text-amber-400" />
                <span>Modul Keuangan Acara SMS IDN</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Pencatatan pemasukan pendaftaran, pengeluaran operasional (venue, katering, trainer), serta perhitungan otomatis laba/rugi per batch acara.
              </p>
            </div>

            <button
              onClick={() => setIsNewEventModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Acara Keuangan Baru</span>
            </button>
          </div>

          {/* Cards Grid for All Finance Events */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => {
              const calc = calculateEventFinance(ev.id);
              const relatedClass = classes.find((c) => c.id === ev.class_id);
              const relatedBatch = batches.find((b) => b.id === ev.batch_id);
              const isProfit = calc.netProfit >= 0;

              return (
                <div
                  key={ev.id}
                  onClick={() => setActiveEventId(ev.id)}
                  className="bg-slate-900/90 border border-amber-500/30 hover:border-amber-500 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all cursor-pointer group flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    {/* Event Status & Category Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${
                          ev.status === 'selesai'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : ev.status === 'berjalan'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        }`}
                      >
                        ● {ev.status}
                      </span>

                      <div className="flex items-center gap-1">
                        {relatedClass && (
                          <span className="text-[10px] bg-slate-950 text-amber-400 border border-slate-800 px-2 py-0.5 rounded font-mono">
                            {relatedClass.nama_kelas}
                          </span>
                        )}
                        <button
                          onClick={(e) => handleDeleteEvent(ev.id, e)}
                          title="Hapus Acara Keuangan"
                          className="p-1 text-slate-500 hover:text-red-400 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Event Title */}
                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-2">
                        {ev.nama_acara}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        <span>
                          {ev.tanggal_mulai} s.d. {ev.tanggal_selesai}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Summary Figures */}
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 space-y-2.5 font-mono">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-sans">Total Pemasukan:</span>
                      <span className="font-bold text-emerald-400">
                        {formatRupiah(calc.totalIncome)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-sans">Total Pengeluaran:</span>
                      <span className="font-bold text-slate-300">
                        {formatRupiah(calc.totalExpense)}
                      </span>
                    </div>

                    <div className="border-t border-slate-800 pt-2 flex justify-between items-center text-xs">
                      <span className="text-slate-300 font-sans font-bold">Laba / Rugi:</span>
                      <div className="text-right">
                        <span
                          className={`font-black ${
                            isProfit ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {formatRupiah(calc.netProfit)}
                        </span>
                        <div
                          className={`text-[10px] font-bold ${
                            isProfit ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          Margin: {calc.marginPct.toFixed(1)}%
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span className="flex items-center gap-1.5 text-[#D88A58]">
                        <FileCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{calc.totalWithProof} dari {calc.totalItemsCount} item ada bukti nota</span>
                      </span>
                    </div>
                  </div>

                  {/* Open Detail Action Footer */}
                  <div className="pt-1 flex items-center justify-between text-xs font-bold text-amber-400 group-hover:translate-x-1 transition-transform">
                    <span>Buka Detail RAB Keuangan →</span>
                    <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* 2. DETAIL VIEW OF A SELECTED FINANCE EVENT (When activeEventId !== null) */}
      {activeEventId && currentEvent && currentCalc && (
        isLpjMode ? (
          <GeneratorLPJ
            event={currentEvent}
            incomes={currentCalc.eventIncomes}
            expenses={currentCalc.eventExpenses}
            classes={classes}
            batches={batches}
            onBack={() => setIsLpjMode(false)}
            onUpdateEvent={(updatedEvent) => {
              setEvents((prev) =>
                prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e))
              );
            }}
          />
        ) : (
        <div className="space-y-6">
          
          {/* Back Navigation & Event Title Banner */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
            <button
              onClick={() => {
                setActiveEventId(null);
                setIsLpjMode(false);
              }}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer w-fit"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← Kembali ke Daftar Acara Keuangan</span>
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                      currentEvent.status === 'selesai'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : currentEvent.status === 'berjalan'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                    }`}
                  >
                    ● {currentEvent.status}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    ID: {currentEvent.id}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white mt-1">
                  {currentEvent.nama_acara}
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Tanggal: {currentEvent.tanggal_mulai} s.d. {currentEvent.tanggal_selesai}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIsLpjMode(true)}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-slate-950" />
                  <span>📄 Generate LPJ Otomatis</span>
                </button>

                <button
                  onClick={() =>
                    alert('Export spreadsheet RAB dalam format Excel/CSV akan aktif saat terhubung ke backend')
                  }
                  className="px-3 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>Export RAB (CSV)</span>
                </button>
              </div>
            </div>
          </div>

          {/* REQUIREMENT 4: RINGKASAN LABA/RUGI (ALWAYS VISIBLE ABOVE BOTH TABS) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Pemasukan */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-1 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Total Pemasukan
                </span>
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {formatRupiah(currentCalc.totalIncome)}
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                {currentCalc.eventIncomes.length} Transaksi Masuk
              </div>
            </div>

            {/* Card 2: Total Pengeluaran */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-1 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Total Pengeluaran
                </span>
                <TrendingDown className="w-5 h-5 text-red-400" />
              </div>
              <div className="text-2xl font-black text-slate-200 font-mono">
                {formatRupiah(currentCalc.totalExpense)}
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                {currentCalc.eventExpenses.length} Pos Pengeluaran
              </div>
            </div>

            {/* Card 3: Laba / Rugi Bersih (Green if profit, Red if loss) */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-1 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Laba / Rugi Bersih
                </span>
                <Calculator className="w-5 h-5 text-amber-400" />
              </div>
              <div
                className={`text-2xl font-black font-mono ${
                  currentCalc.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formatRupiah(currentCalc.netProfit)}
              </div>
              <div className="text-[11px] text-slate-400">
                Pemasukan - Pengeluaran
              </div>
            </div>

            {/* Card 4: Margin % */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 space-y-1 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Margin Keuntungan
                </span>
                <Percent className="w-5 h-5 text-amber-400" />
              </div>
              <div
                className={`text-2xl font-black font-mono ${
                  currentCalc.marginPct >= 0 ? 'text-amber-400' : 'text-red-400'
                }`}
              >
                {currentCalc.marginPct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-400">
                Laba Bersih / Total Pemasukan
              </div>
            </div>
          </div>

          {/* REQUIREMENT 5: ANALISIS TAMBAHAN (CARD KECIL KALKULASI OTOMATIS) */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Analisis Rasio Keuangan Per Peserta (Kalkulasi Otomatis)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans">Total Qty Peserta/Pemasukan</div>
                <div className="text-lg font-bold text-white mt-0.5">
                  {currentCalc.totalParticipantsQty} <span className="text-xs text-slate-400 font-normal">Peserta</span>
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans">Rata-rata Pemasukan / Peserta</div>
                <div className="text-lg font-bold text-emerald-400 mt-0.5">
                  {formatRupiah(currentCalc.avgIncomePerParticipant)}
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="text-[11px] text-slate-400 font-sans">Rata-rata Biaya (Expense) / Peserta</div>
                <div className="text-lg font-bold text-amber-300 mt-0.5">
                  {formatRupiah(currentCalc.avgCostPerParticipant)}
                </div>
              </div>
            </div>
          </div>

          {/* TABS NAVIGATION: PEMASUKAN vs PENGELUARAN */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
            
            {/* Tab Headers */}
            <div className="flex border-b border-slate-800 gap-2">
              <button
                onClick={() => setActiveTab('income')}
                className={`px-5 py-3 font-extrabold text-xs flex items-center gap-2.5 transition-all cursor-pointer border-b-2 ${
                  activeTab === 'income'
                    ? 'border-amber-400 text-amber-400 bg-amber-500/10 rounded-t-xl'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>TAB PEMASUKAN ({currentCalc.eventIncomes.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('expense')}
                className={`px-5 py-3 font-extrabold text-xs flex items-center gap-2.5 transition-all cursor-pointer border-b-2 ${
                  activeTab === 'expense'
                    ? 'border-amber-400 text-amber-400 bg-amber-500/10 rounded-t-xl'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <TrendingDown className="w-4 h-4 text-red-400" />
                <span>TAB PENGELUARAN ({currentCalc.eventExpenses.length})</span>
              </button>
            </div>

            {/* TAB 1: PEMASUKAN */}
            {activeTab === 'income' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                      <span>Rincian Item Pemasukan Acara</span>
                    </h3>
                    <span className="text-xs text-slate-300 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800 font-mono flex items-center gap-1.5 shadow-sm">
                      <FileCheck className="w-3.5 h-3.5 text-[#D88A58]" />
                      <span>
                        <strong className="text-[#D88A58]">{currentCalc.incomesWithProof}</strong> dari {currentCalc.eventIncomes.length} item sudah ada bukti nota
                      </span>
                    </span>
                  </div>

                  <button
                    onClick={() => setIsAddingIncome(true)}
                    className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Baris Pemasukan</span>
                  </button>
                </div>

                {/* Form Quick Add Income */}
                {isAddingIncome && (
                  <form
                    onSubmit={handleAddIncomeItem}
                    className="bg-slate-950 p-4 rounded-xl border border-amber-500/50 space-y-3 animate-fade-in text-xs"
                  >
                    <div className="font-bold text-amber-400">Form Input Baris Pemasukan Baru</div>
                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400">Jenis</label>
                        <select
                          value={newIncomeForm.jenis}
                          onChange={(e) =>
                            setNewIncomeForm({ ...newIncomeForm, jenis: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        >
                          {INCOME_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-slate-400">Nama Peserta / Sumber</label>
                        <input
                          type="text"
                          required
                          placeholder="Nama peserta / yayasan"
                          value={newIncomeForm.nama}
                          onChange={(e) =>
                            setNewIncomeForm({ ...newIncomeForm, nama: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={newIncomeForm.qty}
                          onChange={(e) =>
                            setNewIncomeForm({ ...newIncomeForm, qty: Number(e.target.value) })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Harga Satuan (Rp)</label>
                        <input
                          type="number"
                          step="50000"
                          value={newIncomeForm.harga_satuan}
                          onChange={(e) =>
                            setNewIncomeForm({
                              ...newIncomeForm,
                              harga_satuan: Number(e.target.value),
                            })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Metode Bayar</label>
                        <select
                          value={newIncomeForm.metode}
                          onChange={(e) =>
                            setNewIncomeForm({
                              ...newIncomeForm,
                              metode: e.target.value as IncomePaymentMethod,
                            })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        >
                          <option value="TF">TF (Transfer)</option>
                          <option value="Cash">Cash</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400">Keterangan / Catatan</label>
                        <input
                          type="text"
                          placeholder="Status pelunasan, bank, dsb."
                          value={newIncomeForm.keterangan}
                          onChange={(e) =>
                            setNewIncomeForm({ ...newIncomeForm, keterangan: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Link Bukti Google Drive (Opsional)</label>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/..."
                          value={newIncomeForm.link_bukti}
                          onChange={(e) =>
                            setNewIncomeForm({ ...newIncomeForm, link_bukti: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                        />
                        {!isGoogleDriveUrl(newIncomeForm.link_bukti) && (
                          <p className="text-[11px] text-amber-400 font-medium flex items-center gap-1 mt-1">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>Link ini sepertinya bukan dari Google Drive</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAddingIncome(false)}
                        className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-lg shadow"
                      >
                        Simpan Baris
                      </button>
                    </div>
                  </form>
                )}

                {/* Table Income Items */}
                <div className="overflow-x-auto border border-slate-800 rounded-xl shadow-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-950 text-slate-300 uppercase text-[10px] tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="p-3 w-10 text-center">No</th>
                        <th className="p-3">Jenis</th>
                        <th className="p-3">Nama Peserta / Sumber Dana</th>
                        <th className="p-3 text-center w-16">Qty</th>
                        <th className="p-3 text-right">Harga Satuan</th>
                        <th className="p-3 text-right">Jumlah (Auto)</th>
                        <th className="p-3 text-center">Metode</th>
                        <th className="p-3">Keterangan</th>
                        <th className="p-3 text-center">Bukti Nota</th>
                        <th className="p-3 text-center w-24">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-mono">
                      {currentCalc.eventIncomes.map((inc, index) => {
                        const isEditing = editingIncomeId === inc.id;

                        if (isEditing) {
                          return (
                            <tr key={inc.id} className="bg-amber-950/30">
                              <td className="p-2 text-center text-slate-400">{index + 1}</td>
                              <td className="p-2 font-sans">
                                <select
                                  defaultValue={inc.jenis}
                                  onChange={(e) =>
                                    setEditIncomeForm({
                                      ...editIncomeForm,
                                      jenis: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white"
                                >
                                  {INCOME_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                      {t}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-2 font-sans">
                                <input
                                  type="text"
                                  defaultValue={inc.nama}
                                  onChange={(e) =>
                                    setEditIncomeForm({
                                      ...editIncomeForm,
                                      nama: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <input
                                  type="number"
                                  defaultValue={inc.qty}
                                  onChange={(e) =>
                                    setEditIncomeForm({
                                      ...editIncomeForm,
                                      qty: Number(e.target.value),
                                    })
                                  }
                                  className="w-12 bg-slate-950 border border-amber-500 rounded p-1 text-xs text-center text-white font-mono"
                                />
                              </td>
                              <td className="p-2 text-right">
                                <input
                                  type="number"
                                  defaultValue={inc.harga_satuan}
                                  onChange={(e) =>
                                    setEditIncomeForm({
                                      ...editIncomeForm,
                                      harga_satuan: Number(e.target.value),
                                    })
                                  }
                                  className="w-28 bg-slate-950 border border-amber-500 rounded p-1 text-xs text-right text-white font-mono"
                                />
                              </td>
                              <td className="p-2 text-right font-bold text-amber-400">
                                {formatRupiah(
                                  (editIncomeForm.qty !== undefined
                                    ? editIncomeForm.qty
                                    : inc.qty) *
                                    (editIncomeForm.harga_satuan !== undefined
                                      ? editIncomeForm.harga_satuan
                                      : inc.harga_satuan)
                                )}
                              </td>
                              <td className="p-2 text-center font-sans">
                                <select
                                  defaultValue={inc.metode}
                                  onChange={(e) =>
                                    setEditIncomeForm({
                                      ...editIncomeForm,
                                      metode: e.target.value as any,
                                    })
                                  }
                                  className="bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white"
                                >
                                  <option value="TF">TF</option>
                                  <option value="Cash">Cash</option>
                                  <option value="Lainnya">Lainnya</option>
                                </select>
                              </td>
                              <td className="p-2 font-sans">
                                <input
                                  type="text"
                                  defaultValue={inc.keterangan}
                                  onChange={(e) =>
                                    setEditIncomeForm({
                                      ...editIncomeForm,
                                      keterangan: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white"
                                />
                              </td>
                              <td className="p-2 font-sans">
                                <input
                                  type="url"
                                  placeholder="Link Drive..."
                                  defaultValue={inc.link_bukti || ''}
                                  onChange={(e) =>
                                    setEditIncomeForm({
                                      ...editIncomeForm,
                                      link_bukti: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white font-mono"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => handleSaveIncomeEdit(inc.id)}
                                    className="p-1.5 bg-emerald-500 text-slate-950 rounded hover:bg-emerald-400"
                                    title="Simpan"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setEditingIncomeId(null)}
                                    className="p-1.5 bg-slate-800 text-slate-300 rounded hover:bg-slate-700"
                                    title="Batal"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <tr key={inc.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3 text-center text-slate-500 font-sans">{index + 1}</td>
                            <td className="p-3 font-sans font-bold text-amber-300">
                              <span className="bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 text-[11px]">
                                {inc.jenis}
                              </span>
                            </td>
                            <td className="p-3 font-sans font-medium text-white">{inc.nama}</td>
                            <td className="p-3 text-center font-bold text-slate-200">{inc.qty}</td>
                            <td className="p-3 text-right text-slate-300">
                              {formatRupiah(inc.harga_satuan)}
                            </td>
                            <td className="p-3 text-right font-black text-emerald-400">
                              {formatRupiah(inc.jumlah)}
                            </td>
                            <td className="p-3 text-center font-sans">
                              <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px]">
                                {inc.metode}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400 font-sans italic text-[11px]">
                              {inc.keterangan || '-'}
                            </td>
                            <td className="p-3 text-center font-sans">
                              {inc.link_bukti ? (
                                <div className="flex items-center justify-center gap-1">
                                  <a
                                    href={inc.link_bukti}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 bg-[#C87A4B]/20 hover:bg-[#C87A4B]/30 text-[#D88A58] border border-[#C87A4B]/40 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-all"
                                    title="Buka Bukti Nota di Google Drive (Tab Baru)"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-[#D88A58]" />
                                    <span>Drive ↗</span>
                                  </a>
                                  <button
                                    onClick={() => openDriveModal('income', inc.id, inc.nama, inc.link_bukti || '')}
                                    className="p-1 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded transition-colors"
                                    title="Edit Link Bukti Drive"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleRemoveDriveLink('income', inc.id)}
                                    className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
                                    title="Hapus Link Bukti"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => openDriveModal('income', inc.id, inc.nama, inc.link_bukti || '')}
                                  className="px-2.5 py-1 text-[11px] font-bold bg-[#C87A4B]/10 hover:bg-[#C87A4B]/20 text-[#D88A58] border border-[#C87A4B]/30 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1 shrink-0"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>+ Tempel Link Drive</span>
                                </button>
                              )}
                            </td>
                            <td className="p-3 text-center font-sans">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingIncomeId(inc.id);
                                    setEditIncomeForm(inc);
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteIncomeItem(inc.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-950 font-mono font-bold text-xs border-t-2 border-slate-800 text-white">
                      <tr>
                        <td colSpan={3} className="p-3.5 text-right font-sans uppercase tracking-wider text-slate-400">
                          TOTAL PEMASUKAN:
                        </td>
                        <td className="p-3.5 text-center text-amber-400">
                          {currentCalc.totalParticipantsQty} Pax
                        </td>
                        <td className="p-3.5"></td>
                        <td className="p-3.5 text-right text-emerald-400 text-sm font-black">
                          {formatRupiah(currentCalc.totalIncome)}
                        </td>
                        <td colSpan={4}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: PENGELUARAN */}
            {activeTab === 'expense' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <TrendingDown className="w-4 h-4 text-red-400" />
                      <span>Rincian Item Pengeluaran Operasional</span>
                    </h3>
                    <span className="text-xs text-slate-300 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800 font-mono flex items-center gap-1.5 shadow-sm">
                      <FileCheck className="w-3.5 h-3.5 text-[#D88A58]" />
                      <span>
                        <strong className="text-[#D88A58]">{currentCalc.expensesWithProof}</strong> dari {currentCalc.eventExpenses.length} item sudah ada bukti nota
                      </span>
                    </span>
                  </div>

                  <button
                    onClick={() => setIsAddingExpense(true)}
                    className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Baris Pengeluaran</span>
                  </button>
                </div>

                {/* Form Quick Add Expense */}
                {isAddingExpense && (
                  <form
                    onSubmit={handleAddExpenseItem}
                    className="bg-slate-950 p-4 rounded-xl border border-amber-500/50 space-y-3 animate-fade-in text-xs"
                  >
                    <div className="font-bold text-amber-400">Form Input Baris Pengeluaran Baru</div>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400">Kategori</label>
                        <select
                          value={newExpenseForm.kategori}
                          onChange={(e) =>
                            setNewExpenseForm({ ...newExpenseForm, kategori: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        >
                          {EXPENSE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-slate-400">Nama Item / Deskripsi Pengeluaran</label>
                        <input
                          type="text"
                          required
                          placeholder="Misal: Sewa Hotel, Katering, Tiket..."
                          value={newExpenseForm.nama_item}
                          onChange={(e) =>
                            setNewExpenseForm({ ...newExpenseForm, nama_item: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={newExpenseForm.qty}
                          onChange={(e) =>
                            setNewExpenseForm({ ...newExpenseForm, qty: Number(e.target.value) })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Harga Satuan (Rp)</label>
                        <input
                          type="number"
                          step="50000"
                          value={newExpenseForm.harga_satuan}
                          onChange={(e) =>
                            setNewExpenseForm({
                              ...newExpenseForm,
                              harga_satuan: Number(e.target.value),
                            })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400">Keterangan / Rincian Tambahan</label>
                        <input
                          type="text"
                          placeholder="Nama vendor, nomor kwitansi, atau bukti transfer..."
                          value={newExpenseForm.keterangan}
                          onChange={(e) =>
                            setNewExpenseForm({ ...newExpenseForm, keterangan: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400">Link Bukti Google Drive (Opsional)</label>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/..."
                          value={newExpenseForm.link_bukti}
                          onChange={(e) =>
                            setNewExpenseForm({ ...newExpenseForm, link_bukti: e.target.value })
                          }
                          className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                        />
                        {!isGoogleDriveUrl(newExpenseForm.link_bukti) && (
                          <p className="text-[11px] text-amber-400 font-medium flex items-center gap-1 mt-1">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>Link ini sepertinya bukan dari Google Drive</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAddingExpense(false)}
                        className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-amber-500 text-slate-950 font-bold rounded-lg shadow"
                      >
                        Simpan Baris
                      </button>
                    </div>
                  </form>
                )}

                {/* Table Expense Items */}
                <div className="overflow-x-auto border border-slate-800 rounded-xl shadow-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-950 text-slate-300 uppercase text-[10px] tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="p-3 w-10 text-center">No</th>
                        <th className="p-3">Kategori</th>
                        <th className="p-3">Nama Item / Deskripsi</th>
                        <th className="p-3 text-center w-16">Qty</th>
                        <th className="p-3 text-right">Harga Satuan</th>
                        <th className="p-3 text-right">Jumlah (Auto)</th>
                        <th className="p-3">Keterangan</th>
                        <th className="p-3 text-center">Bukti Nota</th>
                        <th className="p-3 text-center w-24">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-mono">
                      {currentCalc.eventExpenses.map((exp, index) => {
                        const isEditing = editingExpenseId === exp.id;

                        if (isEditing) {
                          return (
                            <tr key={exp.id} className="bg-amber-950/30">
                              <td className="p-2 text-center text-slate-400">{index + 1}</td>
                              <td className="p-2 font-sans">
                                <select
                                  defaultValue={exp.kategori}
                                  onChange={(e) =>
                                    setEditExpenseForm({
                                      ...editExpenseForm,
                                      kategori: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white"
                                >
                                  {EXPENSE_CATEGORIES.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-2 font-sans">
                                <input
                                  type="text"
                                  defaultValue={exp.nama_item}
                                  onChange={(e) =>
                                    setEditExpenseForm({
                                      ...editExpenseForm,
                                      nama_item: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <input
                                  type="number"
                                  defaultValue={exp.qty}
                                  onChange={(e) =>
                                    setEditExpenseForm({
                                      ...editExpenseForm,
                                      qty: Number(e.target.value),
                                    })
                                  }
                                  className="w-12 bg-slate-950 border border-amber-500 rounded p-1 text-xs text-center text-white font-mono"
                                />
                              </td>
                              <td className="p-2 text-right">
                                <input
                                  type="number"
                                  defaultValue={exp.harga_satuan}
                                  onChange={(e) =>
                                    setEditExpenseForm({
                                      ...editExpenseForm,
                                      harga_satuan: Number(e.target.value),
                                    })
                                  }
                                  className="w-28 bg-slate-950 border border-amber-500 rounded p-1 text-xs text-right text-white font-mono"
                                />
                              </td>
                              <td className="p-2 text-right font-bold text-amber-400">
                                {formatRupiah(
                                  (editExpenseForm.qty !== undefined
                                    ? editExpenseForm.qty
                                    : exp.qty) *
                                    (editExpenseForm.harga_satuan !== undefined
                                      ? editExpenseForm.harga_satuan
                                      : exp.harga_satuan)
                                )}
                              </td>
                              <td className="p-2 font-sans">
                                <input
                                  type="text"
                                  defaultValue={exp.keterangan}
                                  onChange={(e) =>
                                    setEditExpenseForm({
                                      ...editExpenseForm,
                                      keterangan: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white"
                                />
                              </td>
                              <td className="p-2 font-sans">
                                <input
                                  type="url"
                                  placeholder="Link Drive..."
                                  defaultValue={exp.link_bukti || ''}
                                  onChange={(e) =>
                                    setEditExpenseForm({
                                      ...editExpenseForm,
                                      link_bukti: e.target.value,
                                    })
                                  }
                                  className="w-full bg-slate-950 border border-amber-500 rounded p-1 text-xs text-white font-mono"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => handleSaveExpenseEdit(exp.id)}
                                    className="p-1.5 bg-emerald-500 text-slate-950 rounded hover:bg-emerald-400"
                                    title="Simpan"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setEditingExpenseId(null)}
                                    className="p-1.5 bg-slate-800 text-slate-300 rounded hover:bg-slate-700"
                                    title="Batal"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <tr key={exp.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3 text-center text-slate-500 font-sans">{index + 1}</td>
                            <td className="p-3 font-sans font-bold">
                              <span
                                className="px-2 py-0.5 rounded border text-[10px]"
                                style={{
                                  backgroundColor: `${
                                    CATEGORY_COLOR_PALETTE[exp.kategori] || '#64748b'
                                  }20`,
                                  borderColor: `${
                                    CATEGORY_COLOR_PALETTE[exp.kategori] || '#64748b'
                                  }50`,
                                  color: CATEGORY_COLOR_PALETTE[exp.kategori] || '#94a3b8',
                                }}
                              >
                                {exp.kategori}
                              </span>
                            </td>
                            <td className="p-3 font-sans font-medium text-white">{exp.nama_item}</td>
                            <td className="p-3 text-center font-bold text-slate-200">{exp.qty}</td>
                            <td className="p-3 text-right text-slate-300">
                              {formatRupiah(exp.harga_satuan)}
                            </td>
                            <td className="p-3 text-right font-black text-slate-200">
                              {formatRupiah(exp.jumlah)}
                            </td>
                            <td className="p-3 text-slate-400 font-sans italic text-[11px]">
                              {exp.keterangan || '-'}
                            </td>
                            <td className="p-3 text-center font-sans">
                              {exp.link_bukti ? (
                                <div className="flex items-center justify-center gap-1">
                                  <a
                                    href={exp.link_bukti}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 bg-[#C87A4B]/20 hover:bg-[#C87A4B]/30 text-[#D88A58] border border-[#C87A4B]/40 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-all"
                                    title="Buka Bukti Nota di Google Drive (Tab Baru)"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-[#D88A58]" />
                                    <span>Drive ↗</span>
                                  </a>
                                  <button
                                    onClick={() => openDriveModal('expense', exp.id, exp.nama_item, exp.link_bukti || '')}
                                    className="p-1 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded transition-colors"
                                    title="Edit Link Bukti Drive"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleRemoveDriveLink('expense', exp.id)}
                                    className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
                                    title="Hapus Link Bukti"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => openDriveModal('expense', exp.id, exp.nama_item, exp.link_bukti || '')}
                                  className="px-2.5 py-1 text-[11px] font-bold bg-[#C87A4B]/10 hover:bg-[#C87A4B]/20 text-[#D88A58] border border-[#C87A4B]/30 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1 shrink-0"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>+ Tempel Link Drive</span>
                                </button>
                              )}
                            </td>
                            <td className="p-3 text-center font-sans">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingExpenseId(exp.id);
                                    setEditExpenseForm(exp);
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteExpenseItem(exp.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-950 font-mono font-bold text-xs border-t-2 border-slate-800 text-white">
                      <tr>
                        <td colSpan={3} className="p-3.5 text-right font-sans uppercase tracking-wider text-slate-400">
                          TOTAL PENGELUARAN:
                        </td>
                        <td className="p-3.5"></td>
                        <td className="p-3.5"></td>
                        <td className="p-3.5 text-right text-amber-400 text-sm font-black">
                          {formatRupiah(currentCalc.totalExpense)}
                        </td>
                        <td colSpan={3}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* REQUIREMENT 3 TAB PENGELUARAN: RINGKASAN BREAKDOWN PER KATEGORI IN CHART (RECHARTS) */}
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <PieChartIcon className="w-5 h-5 text-amber-400" />
                      <h4 className="text-sm font-bold text-white">
                        Breakdown Persentase Pengeluaran Per Kategori
                      </h4>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      Visualisasi Alokasi Biaya
                    </span>
                  </div>

                  {categoryBreakdownData.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      
                      {/* Recharts Pie Chart Visual */}
                      <div className="md:col-span-6 h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryBreakdownData}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {categoryBreakdownData.map((entry) => (
                                <Cell
                                  key={`cell-${entry.name}`}
                                  fill={
                                    CATEGORY_COLOR_PALETTE[entry.name] || '#64748b'
                                  }
                                  stroke="#0f172a"
                                  strokeWidth={2}
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(val: number) => formatRupiah(val)}
                              contentStyle={{
                                backgroundColor: '#0f172a',
                                borderColor: '#f59e0b',
                                borderRadius: '0.75rem',
                                color: '#fff',
                                fontSize: '12px',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Category Breakdown Table / Legend Details */}
                      <div className="md:col-span-6 space-y-2">
                        {categoryBreakdownData.map((item) => (
                          <div
                            key={item.name}
                            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    CATEGORY_COLOR_PALETTE[item.name] || '#64748b',
                                }}
                              />
                              <span className="font-bold text-slate-200">{item.name}</span>
                            </div>

                            <div className="flex items-center gap-3 font-mono">
                              <span className="text-slate-400">{item.percentage}%</span>
                              <span className="font-bold text-white">
                                {formatRupiah(item.value)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Belum ada pengeluaran yang dicatat.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        )
      )}

      {/* MODAL: BUAT ACARA KEUANGAN BARU */}
      {isNewEventModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-scale-up">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                <span>Buat Acara Keuangan (RAB) Baru</span>
              </h3>
              <button
                onClick={() => setIsNewEventModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              
              {/* Nama Acara */}
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Nama Acara Keuangan</label>
                <input
                  type="text"
                  required
                  placeholder="Misal: SMS-AI-IT Solo Batch 08, Edutrip Kepsek, dsb."
                  value={newEventNama}
                  onChange={(e) => setNewEventNama(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Link to Class & Batch */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Kaitkan Kelas (Opsional)</label>
                  <select
                    value={newEventClassId}
                    onChange={(e) => setNewEventClassId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                  >
                    <option value="">-- Tanpa Kelas --</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama_kelas}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Kaitkan Batch (Opsional)</label>
                  <select
                    value={newEventBatchId}
                    onChange={(e) => setNewEventBatchId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                  >
                    <option value="">-- Tanpa Batch --</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nama_batch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tanggal Mulai & Selesai */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Tanggal Mulai</label>
                  <input
                    type="date"
                    required
                    value={newEventMulai}
                    onChange={(e) => setNewEventMulai(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Tanggal Selesai</label>
                  <input
                    type="date"
                    required
                    value={newEventSelesai}
                    onChange={(e) => setNewEventSelesai(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono"
                  />
                </div>
              </div>

              {/* Status Acara */}
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Status Acara Keuangan</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'rencana', label: 'Rencana' },
                    { key: 'berjalan', label: 'Berjalan' },
                    { key: 'selesai', label: 'Selesai' },
                  ].map((s) => (
                    <button
                      type="button"
                      key={s.key}
                      onClick={() => setNewEventStatus(s.key as FinanceEventStatus)}
                      className={`py-2 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        newEventStatus === s.key
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-950 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewEventModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg cursor-pointer transition-all"
                >
                  Buat Acara & Buka Detail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TEMPEL LINK GOOGLE DRIVE BUKTI NOTA */}
      {driveModalState.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-[#C87A4B]/50 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#D88A58]" />
                <span>Link Bukti Nota / Kwitansi (Drive)</span>
              </h3>
              <button
                onClick={() => setDriveModalState({ ...driveModalState, isOpen: false })}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <p className="text-[10px] text-slate-400 font-sans uppercase tracking-wider">Item Target:</p>
                <p className="font-bold text-amber-300 font-sans">{driveModalState.itemName}</p>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-300">URL / Link Google Drive</label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/file/d/..."
                  value={driveModalState.url}
                  onChange={(e) =>
                    setDriveModalState({ ...driveModalState, url: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono placeholder-slate-600 focus:outline-none focus:border-[#D88A58]"
                />

                {driveModalState.url.trim() !== '' && !isGoogleDriveUrl(driveModalState.url) && (
                  <div className="p-2.5 bg-amber-950/40 border border-amber-500/30 rounded-xl text-amber-300 text-[11px] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Link ini sepertinya bukan dari Google Drive. Kamu tetap bisa menyimpannya, namun pastikan link dapat diakses.
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                {driveModalState.currentUrl ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveDriveLink(driveModalState.itemType, driveModalState.itemId)}
                    className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold transition-all"
                  >
                    Hapus Link
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDriveModalState({ ...driveModalState, isOpen: false })}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDriveLink}
                    className="px-4 py-1.5 bg-[#C87A4B] hover:bg-[#b06a3e] text-white font-bold rounded-xl shadow-lg transition-all"
                  >
                    Simpan Link
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

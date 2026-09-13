import React, { useState, useEffect } from 'react';
import { Check, X, Search, UserPlus, Clock } from 'lucide-react';
import { RegistrationItem, ParticipantItem, BatchItem } from '../../types';
import { api } from '../../api';

interface RegistrationManagerProps {
  batches: BatchItem[];
  onParticipantAdded: (participant: ParticipantItem) => Promise<void> | void;
}

export const RegistrationManager: React.FC<RegistrationManagerProps> = ({ batches, onParticipantAdded }) => {
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  const [selectedRegForApprove, setSelectedRegForApprove] = useState<RegistrationItem | null>(null);
  const [approveBatchId, setApproveBatchId] = useState<string>('');

  useEffect(() => {
    loadRegistrations();
  }, []);

  const loadRegistrations = async () => {
    setIsLoading(true);
    try {
      const data = await api.get<RegistrationItem[]>('/api/registrations');
      // Sort by newest first
      data.sort((a, b) => new Date(b.tanggal_daftar).getTime() - new Date(a.tanggal_daftar).getTime());
      setRegistrations(data);
    } catch (error) {
      console.error('Failed to load registrations', error);
    } finally {
      setIsLoading(false);
    }
  };

  const confirmApprove = async () => {
    if (!selectedRegForApprove) return;
    if (!approveBatchId) {
      alert('Pilih batch terlebih dahulu.');
      return;
    }
    
    const reg = selectedRegForApprove;
    
    try {
      // 1. Update status to approved and set batch_id
      await api.put(`/api/registrations/${reg.id}`, { ...reg, status: 'approved', batch_id: approveBatchId });
      
      // 2. Create Participant
      // Format no_wa consistently, guarding against undefined/null
      const cleanWa = String(reg.nomor_wa || '').replace(/[^0-9]/g, '');
      
      const newParticipant: ParticipantItem = {
        id: `p-${Date.now()}`,
        nama: reg.nama_lengkap,
        email: reg.email,
        no_wa: cleanWa,
        nomor_wa: cleanWa,
        asal_yayasan_sekolah: reg.nama_lembaga || '-',
        batch_id: approveBatchId,
        token_pribadi: `SMS-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        token_unlock_kelas_lain: [],
        status_sertifikat: 'belum',
        url_sertifikat: null,
        nomor_sertifikat: null,
      };

      // Call parent handler to create participant and update state.
      await onParticipantAdded(newParticipant);
      
      // Update local state
      setRegistrations(prev => prev.map(r => r.id === reg.id ? { ...r, status: 'approved', batch_id: approveBatchId } : r));
      
      setSelectedRegForApprove(null);
      setApproveBatchId('');
      alert('Pendaftaran disetujui dan akun peserta berhasil dibuat.');
    } catch (error) {
      console.error('Failed to approve registration', error);
      alert('Gagal menyetujui pendaftaran.');
    }
  };

  const handleReject = async (reg: RegistrationItem) => {
    if (!window.confirm(`Tolak pendaftaran untuk ${reg.nama_lengkap}?`)) return;

    try {
      await api.put(`/api/registrations/${reg.id}`, { ...reg, status: 'rejected' });
      setRegistrations(prev => prev.map(r => r.id === reg.id ? { ...r, status: 'rejected' } : r));
    } catch (error) {
      console.error('Failed to reject registration', error);
      alert('Gagal menolak pendaftaran.');
    }
  };

  const filteredRegistrations = registrations.filter(r => {
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesSearch = 
      r.nama_lengkap.toLowerCase().includes(searchTerm.toLowerCase()) || 
      r.nomor_wa.includes(searchTerm) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (isLoading) {
    return <div className="p-8 text-center text-slate-400">Memuat data pendaftar...</div>;
  }

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, WA, atau email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-black/20 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-amber-500/50"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex-1 sm:flex-none transition-colors ${
                filterStatus === status 
                  ? 'bg-amber-500 text-black' 
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {status === 'all' ? 'Semua' : status === 'pending' ? 'Menunggu' : status === 'approved' ? 'Disetujui' : 'Ditolak'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white/5 rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs uppercase bg-black/40 text-slate-400 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 font-semibold">Pendaftar</th>
                <th className="px-6 py-4 font-semibold">Kontak</th>
                <th className="px-6 py-4 font-semibold">Lembaga</th>
                <th className="px-6 py-4 font-semibold">Batch</th>
                <th className="px-6 py-4 font-semibold text-center">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRegistrations.map((reg) => {
                const batch = batches.find(b => b.id === reg.batch_id);
                return (
                  <tr key={reg.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{reg.nama_lengkap}</div>
                      <div className="text-xs text-slate-500 mt-1">{reg.jenis_kelamin}, {reg.posisi_jabatan || '-'}</div>
                      <div className="text-xs text-slate-500">Daftar: {new Date(reg.tanggal_daftar).toLocaleDateString('id-ID')}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs">{reg.nomor_wa}</div>
                      <div className="text-xs text-slate-500 mt-1">{reg.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{reg.nama_lembaga || '-'}</div>
                      <div className="text-xs text-slate-500 mt-1">{reg.kota_kabupaten}, {reg.provinsi}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center px-2 py-1 rounded-md bg-amber-500/10 text-amber-400 text-xs font-medium border border-amber-500/20">
                        {batch ? batch.nama_batch : 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {reg.status === 'pending' && <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2 py-1 rounded-full text-xs font-semibold"><Clock className="w-3 h-3"/> Menunggu</span>}
                      {reg.status === 'approved' && <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full text-xs font-semibold"><Check className="w-3 h-3"/> Disetujui</span>}
                      {reg.status === 'rejected' && <span className="inline-flex items-center gap-1 text-red-400 bg-red-400/10 px-2 py-1 rounded-full text-xs font-semibold"><X className="w-3 h-3"/> Ditolak</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {reg.status === 'pending' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedRegForApprove(reg);
                                setApproveBatchId(''); // reset selection
                              }}
                              title="Setujui & Buat Akun"
                              className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-lg transition-colors border border-emerald-500/20 hover:border-emerald-500"
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleReject(reg)}
                              title="Tolak Pendaftaran"
                              className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors border border-red-500/20 hover:border-red-500"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredRegistrations.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    Tidak ada pendaftar yang sesuai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approve Registration Modal */}
      {selectedRegForApprove && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1A1A1C] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-white/5 bg-[#121214]">
              <h3 className="text-xl font-bold text-white">Setujui Pendaftaran</h3>
              <p className="text-sm text-slate-400 mt-1">Pilih batch untuk <span className="font-semibold text-amber-400">{selectedRegForApprove.nama_lengkap}</span></p>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Masukkan ke Batch
                </label>
                <select
                  value={approveBatchId}
                  onChange={(e) => setApproveBatchId(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  <option value="">-- Pilih Batch --</option>
                  {batches.map(b => (
                    <option key={b.id} value={b.id}>{b.nama_batch}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-6 border-t border-white/5 bg-[#121214] flex justify-end gap-3">
              <button
                onClick={() => {
                  setSelectedRegForApprove(null);
                  setApproveBatchId('');
                }}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={confirmApprove}
                disabled={!approveBatchId}
                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Setujui & Buat Akun
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ShieldAlert } from 'lucide-react';
import { BatchItem, RegistrationItem } from '../types';
import { api } from '../api';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({ isOpen, onClose }) => {
  const [batches, setBatches] = useState<BatchItem[]>([]);
  
  useEffect(() => {
    if (!isOpen) return;
    fetch((import.meta.env.VITE_API_URL || 'https://sms-portal-api.gilangjanuar210.workers.dev') + '/api/public/batches')
      .then(r => r.json())
      .then(data => setBatches(data))
      .catch(() => {});
  }, [isOpen]);
  const [formData, setFormData] = useState<Partial<RegistrationItem>>({
    batch_id: '',
    email: '',
    nama_lengkap: '',
    nama_panggilan: '',
    nomor_wa: '',
    jenis_kelamin: '',
    punya_yayasan: '',
    nama_lembaga: '',
    alamat_lembaga: '',
    provinsi: '',
    kota_kabupaten: '',
    program_pendidikan: '',
    tahun_berdiri: '',
    posisi_jabatan: '',
    harapan_training: '',
    sumber_info: '',
    bawa_kendaraan: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Basic Validation
    if (!formData.batch_id || !formData.email || !formData.nama_lengkap || !formData.nomor_wa) {
      setErrorMsg('Harap lengkapi field yang wajib diisi (Batch, Email, Nama Lengkap, Nomor WA).');
      return;
    }

    setIsSubmitting(true);
    try {
      const newRegistration: RegistrationItem = {
        ...(formData as RegistrationItem),
        id: `reg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        status: 'pending',
        tanggal_daftar: new Date().toISOString(),
      };

      await api.post('/api/registrations', newRegistration);
      
      setSuccessMsg('Pendaftaran berhasil dikirim. Menunggu persetujuan admin. Anda dapat menggunakan Nomor WA Anda untuk login setelah disetujui.');
      
      setTimeout(() => {
        onClose();
        // Reset form
        setFormData({
          batch_id: '',
          email: '',
          nama_lengkap: '',
          nama_panggilan: '',
          nomor_wa: '',
          jenis_kelamin: '',
          punya_yayasan: '',
          nama_lembaga: '',
          alamat_lembaga: '',
          provinsi: '',
          kota_kabupaten: '',
          program_pendidikan: '',
          tahun_berdiri: '',
          posisi_jabatan: '',
          harapan_training: '',
          sumber_info: '',
          bawa_kendaraan: '',
        });
        setSuccessMsg('');
      }, 5000);
    } catch (e: any) {
      setErrorMsg(e.message || 'Gagal mengirim pendaftaran.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#1A1A1C] border border-white/10 rounded-2xl w-full max-w-3xl my-8 relative shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-[#121214] shrink-0 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold text-white">Formulir Pendaftaran</h2>
            <p className="text-sm text-slate-400 mt-1">Daftar untuk mengikuti pelatihan SMS.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          
          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span className="leading-snug">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span className="leading-snug">{successMsg}</span>
            </div>
          )}

          <form id="registration-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Batch */}
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Pilih Batch <span className="text-red-500">*</span>
                </label>
                <select
                  name="batch_id"
                  value={formData.batch_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                  required
                >
                  <option value="">-- Pilih Batch --</option>
                  {batches.map(b => (
                    <option key={b.id} value={b.id}>{b.nama_batch}</option>
                  ))}
                </select>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                  placeholder="email@contoh.com"
                  required
                />
              </div>

              {/* Nomor WA */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Nomor WA <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nomor_wa"
                  value={formData.nomor_wa}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                  placeholder="081234567890"
                  required
                />
              </div>

              {/* Nama Lengkap */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nama_lengkap"
                  value={formData.nama_lengkap}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                  required
                />
              </div>

              {/* Nama Panggilan */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Nama Panggilan
                </label>
                <input
                  type="text"
                  name="nama_panggilan"
                  value={formData.nama_panggilan}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>

              {/* Jenis Kelamin */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Jenis Kelamin
                </label>
                <select
                  name="jenis_kelamin"
                  value={formData.jenis_kelamin}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  <option value="">-- Pilih --</option>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              {/* Punya Yayasan */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Sudah punya yayasan pendidikan?
                </label>
                <select
                  name="punya_yayasan"
                  value={formData.punya_yayasan}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  <option value="">-- Pilih --</option>
                  <option value="Sudah">Sudah</option>
                  <option value="Belum">Belum</option>
                </select>
              </div>

              {/* Nama Lembaga */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Nama lembaga pendidikan
                </label>
                <input
                  type="text"
                  name="nama_lembaga"
                  value={formData.nama_lembaga}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                  placeholder="Sekolah/Pesantren/TPQ/Kursus dll"
                />
              </div>

              {/* Posisi Jabatan */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Posisi jabatan sebagai apa?
                </label>
                <input
                  type="text"
                  name="posisi_jabatan"
                  value={formData.posisi_jabatan}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>

              {/* Provinsi */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Provinsi
                </label>
                <input
                  type="text"
                  name="provinsi"
                  value={formData.provinsi}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>

              {/* Kota/Kabupaten */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Kota/Kabupaten
                </label>
                <input
                  type="text"
                  name="kota_kabupaten"
                  value={formData.kota_kabupaten}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>

              {/* Alamat Lembaga */}
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Alamat lembaga pendidikan
                </label>
                <textarea
                  name="alamat_lembaga"
                  value={formData.alamat_lembaga}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>

              {/* Program Pendidikan */}
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Program pendidikan yang dimiliki
                </label>
                <input
                  type="text"
                  name="program_pendidikan"
                  value={formData.program_pendidikan}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>

              {/* Tahun Berdiri */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Perkiraan tahun awal berdiri
                </label>
                <input
                  type="text"
                  name="tahun_berdiri"
                  value={formData.tahun_berdiri}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                  placeholder="Misal: 2015"
                />
              </div>

              {/* Membawa Kendaraan */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Membawa Kendaraan Pribadi?
                </label>
                <select
                  name="bawa_kendaraan"
                  value={formData.bawa_kendaraan}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                >
                  <option value="">-- Pilih --</option>
                  <option value="Ya">Ya</option>
                  <option value="Tidak">Tidak</option>
                </select>
              </div>

              {/* Sumber Info */}
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Tahu Dari Mana Training Bootcamp SMS IDN?
                </label>
                <input
                  type="text"
                  name="sumber_info"
                  value={formData.sumber_info}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>

              {/* Harapan Training */}
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Tuliskan minimal 3 harapan/hal yang diinginkan dari training ini
                </label>
                <textarea
                  name="harapan_training"
                  value={formData.harapan_training}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50 [&>option]:bg-slate-900 [&>option]:text-white"
                />
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 bg-[#121214] flex justify-end gap-3 shrink-0 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            form="registration-form"
            disabled={isSubmitting || !!successMsg}
            className="px-6 py-2.5 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-black transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Mengirim...' : 'Kirim Pendaftaran'}
          </button>
        </div>
      </div>
    </div>
  );
};

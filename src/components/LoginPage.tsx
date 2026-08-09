import React, { useState } from 'react';
import { ParticipantItem, ClassItem, BatchItem } from '../types';
import { Phone, Key, ArrowRight, Shield, Sparkles, BookOpen, Clock, MapPin, CheckCircle2, ShieldAlert } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (participant: ParticipantItem) => void;
  onOpenAdminMode?: () => void;
  participants: ParticipantItem[];
  classes?: ClassItem[];
  batches?: BatchItem[];
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onOpenAdminMode, participants, classes = [], batches = [] }) => {
  const [identifier, setIdentifier] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Silakan masukkan Nomor WA atau Token Pribadi Anda.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const cleanInput = identifier.trim().toLowerCase().replace(/[^a-z0-9]/g, '');

      const found = participants.find((p) => {
        const cleanWa = p.nomor_wa ? p.nomor_wa.replace(/[^0-9]/g, '') : '';
        const cleanToken = p.token_pribadi.toLowerCase().replace(/[^a-z0-9]/g, '');
        return (
          cleanWa.includes(cleanInput) ||
          cleanInput.includes(cleanWa) ||
          cleanToken === cleanInput ||
          p.token_pribadi.toLowerCase() === identifier.trim().toLowerCase()
        );
      });

      setIsLoading(false);

      if (found) {
        onLoginSuccess(found);
      } else {
        setErrorMsg('Nomor WA atau Token Pribadi tidak ditemukan. Pastikan data terdaftar pada batch SMS.');
      }
    }, 300);
  };

  const handlePresetSelect = (p: ParticipantItem) => {
    setIdentifier(p.token_pribadi);
    setErrorMsg('');
    onLoginSuccess(p);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-b border-amber-500/20 py-12 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Program IDN - Integrasi Data Nusantara</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-amber-100 to-amber-400 bg-clip-text text-transparent">
            SMS Portal — Sekolah Mengelola Sekolah
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Portal Pembelajaran & Akses Materi Intensif 4 Hari (Konsep 7-Eleven: 07.00 - 23.00) untuk Pengurus Yayasan, Kepala Sekolah, Guru IT & Pesantren.
          </p>
        </div>
      </div>

      {/* Main Content: Login Form & Presets */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Login Form */}
        <div className="lg:col-span-5 bg-[#1C1815] border border-[#C87A4B]/30 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6">
          {/* Logo Display Above Form */}
          <div className="flex flex-col items-center text-center space-y-2">
            <img
              src="/logo_sms_new.png"
              alt="Logo SMS"
              className="w-24 h-24 object-contain filter drop-shadow-lg transition-transform hover:scale-105 duration-300"
            />
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mt-2">
              <Key className="w-5 h-5 text-[#D88A58]" />
              <span>Login Peserta Training</span>
            </h2>
            <p className="text-xs text-slate-400">
              Masukkan Nomor WhatsApp terdaftar atau Token Pribadi Anda untuk mengakses materi kelas.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2">
              <span className="font-bold">•</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="identifier" className="block text-xs font-semibold text-amber-200 mb-1.5">
                Nomor WA atau Token Pribadi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Contoh: 081234567890 atau SMS-MNJ-2026"
                  className="w-full pl-9 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Format Token: <code className="text-amber-400 font-mono">SMS-XXXX-XXXX</code>
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span>Memverifikasi...</span>
              ) : (
                <>
                  <span>Masuk Ke Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Admin Switch Link */}
          {onOpenAdminMode && (
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-400">
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Pengelola / Tim Admin SMS?</span>
              </div>
              <button
                type="button"
                onClick={onOpenAdminMode}
                className="text-amber-400 font-bold hover:underline cursor-pointer"
              >
                Login Admin &rarr;
              </button>
            </div>
          )}

          {/* Security note */}
          <div className="pt-2 border-t border-slate-800 flex items-center gap-2 text-[11px] text-slate-400">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Akses terproteksi sesuai pendaftaran kelas batch SMS Anda.</span>
          </div>
        </div>

        {/* Right Column: Fast Demo Quick Login Presets & Class Overview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider">
                  Uji Coba Langsung (Akun Contoh)
                </h3>
                <p className="text-xs text-slate-400">
                  Klik salah satu akun di bawah ini untuk langsung masuk sebagai peserta contoh:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {participants.map((p) => {
                const batch = batches.find((b) => b.id === p.batch_id);
                const cls = classes.find((c) => c.id === batch?.class_id);

                return (
                  <button
                    key={p.id}
                    onClick={() => handlePresetSelect(p)}
                    className="text-left p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-900 transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs text-amber-200 group-hover:text-amber-300">
                        {p.nama}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
                        {cls?.nama_kelas}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {p.asal_yayasan_sekolah}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>WA: {p.nomor_wa}</span>
                      <span className="text-amber-400/80">Token: {p.token_pribadi}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 SMS Program Overview */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>4 Program Utama Sekolah Mengelola Sekolah (SMS)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {classes.map((cls) => (
                <div key={cls.id} className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                  <div className="font-bold text-amber-300">{cls.nama_kelas}</div>
                  <div className="text-slate-300 font-medium my-0.5">{cls.tagline}</div>
                  <div className="text-slate-400 text-[11px] line-clamp-2">{cls.deskripsi_singkat}</div>
                  <div className="mt-2 text-[10px] text-slate-500">
                    Trainer: <span className="text-slate-300">{cls.trainer_utama}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <p>© 2026 SMS Portal — PT IDN (Integrasi Data Nusantara). Seluruh Hak Cipta Dilindungi.</p>
      </footer>
    </div>
  );
};


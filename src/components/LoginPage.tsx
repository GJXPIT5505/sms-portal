import React, { useState } from 'react';
import { ParticipantItem, ClassItem, BatchItem } from '../types';
import { Key, ArrowRight, Shield, Sparkles, ShieldAlert, GraduationCap, ChevronRight, UserPlus, Mail } from 'lucide-react';
import { RegistrationModal } from './RegistrationModal';
import { Turnstile } from '@marsidev/react-turnstile';
import { api } from '../api';

interface LoginPageProps {
  onLoginSuccess: (participant: ParticipantItem) => void;
  onOpenAdminMode?: () => void;
  participants: ParticipantItem[];
  classes?: ClassItem[];
  batches?: BatchItem[];
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onOpenAdminMode, participants, classes = [], batches = [] }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [pin, setPin] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);

  const handleRequestPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Silakan masukkan Nomor WA atau Token Pribadi Anda.');
      return;
    }
    
    if (!turnstileToken) {
      setErrorMsg('Silakan selesaikan CAPTCHA terlebih dahulu.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.post('/api/auth/request-pin', { identifier, turnstileToken });
      setMaskedEmail(data.maskedEmail);
      setStep(2);
      setSuccessMsg(`Kode PIN telah dikirim ke email Anda: ${data.maskedEmail}`);
    } catch (e: any) {
      setErrorMsg(e.message || 'Gagal mengirim PIN.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!pin.trim()) {
      setErrorMsg('Silakan masukkan kode PIN 6 digit.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.post('/api/auth/verify-pin', { identifier, pin });
      onLoginSuccess(data.participant);
    } catch (e: any) {
      setErrorMsg(e.message || 'PIN salah atau sudah kedaluwarsa.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-600/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[150px] mix-blend-screen" />
        <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] bg-orange-500/5 rounded-full blur-[100px] mix-blend-screen" />
      </div>

      <div className="flex-1 flex flex-col lg:flex-row z-10 w-full max-w-[1600px] mx-auto">
        
        {/* LEFT COLUMN: Login Form */}
        <div className="w-full lg:w-5/12 xl:w-1/3 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 xl:px-20 min-h-screen border-r border-white/5 bg-black/40 backdrop-blur-3xl">
          
          <div className="w-full max-w-sm mx-auto space-y-10">
            {/* Logo & Header */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-block p-1 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/5 border border-amber-500/20 shadow-2xl">
                <img
                  src="/logo_sms_new.png"
                  alt="Logo SMS"
                  className="w-20 h-20 object-contain drop-shadow-xl"
                />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-white">
                  Selamat Datang
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Masuk ke Portal <strong className="text-slate-200">Sekolah Mengelola Sekolah (SMS)</strong> untuk mengakses materi intensif Anda.
                </p>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={step === 1 ? handleRequestPin : handleVerifyPin} className="space-y-6">
              
              {errorMsg && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                  <span className="leading-snug">{errorMsg}</span>
                </div>
              )}

              {successMsg && step === 2 && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <Mail className="w-5 h-5 shrink-0 mt-0.5" />
                  <span className="leading-snug">{successMsg}</span>
                </div>
              )}

              {step === 1 ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="identifier" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Nomor WhatsApp / Token
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-amber-500 transition-colors">
                        <Key className="w-5 h-5" />
                      </div>
                      <input
                        id="identifier"
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 focus:ring-4 focus:ring-amber-500/10 transition-all duration-300"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium pl-1">
                      Atau gunakan token: <span className="text-amber-400/80 font-mono tracking-widest">SMS-XXXX-XXXX</span>
                    </p>
                  </div>
                  
                  <div className="pt-2">
                    <Turnstile 
                      siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'} 
                      onSuccess={(token) => setTurnstileToken(token)}
                      options={{
                        theme: 'dark'
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="pin" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Kode PIN (6 Digit)
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-amber-500 transition-colors">
                        <Key className="w-5 h-5" />
                      </div>
                      <input
                        id="pin"
                        type="text"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        placeholder="123456"
                        maxLength={6}
                        className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 focus:ring-4 focus:ring-amber-500/10 transition-all duration-300 font-mono text-center tracking-[0.5em] text-lg"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs px-1">
                    <button type="button" onClick={() => setStep(1)} className="text-slate-400 hover:text-white transition-colors">
                      Kembali
                    </button>
                    <button type="button" onClick={handleRequestPin} disabled={isLoading} className="text-amber-400 hover:text-amber-300 font-semibold transition-colors disabled:opacity-50">
                      Kirim Ulang PIN
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-6 rounded-2xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_30px_rgba(245,158,11,0.4)] transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    <span>Memproses...</span>
                  </div>
                ) : (
                  <>
                    <span>{step === 1 ? 'Lanjut ke Verifikasi' : 'Masuk Ke Dashboard'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-white/10"></div>
                <span className="flex-shrink-0 mx-4 text-xs text-slate-500 uppercase tracking-widest">Belum punya akun?</span>
                <div className="flex-grow border-t border-white/10"></div>
              </div>

              <button
                type="button"
                onClick={() => setIsRegModalOpen(true)}
                className="w-full py-4 px-6 rounded-2xl font-bold text-sm bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Daftar Sekarang</span>
              </button>
            </form>

            <div className="space-y-6 pt-6 border-t border-white/10">
              {/* Security note */}
              <div className="flex items-center gap-3 text-xs text-slate-400 bg-white/5 p-4 rounded-2xl border border-white/5">
                <Shield className="w-5 h-5 text-emerald-500 shrink-0" />
                <span className="leading-relaxed">
                  Akses terproteksi. Pastikan nomor Anda terdaftar pada batch pelatihan.
                </span>
              </div>

              {/* Admin Switch Link */}
              {onOpenAdminMode && (
                <div className="flex items-center justify-center gap-2 text-xs">
                  <span className="text-slate-500">Pengelola / Tim Admin?</span>
                  <button
                    type="button"
                    onClick={onOpenAdminMode}
                    className="text-amber-500 font-semibold hover:text-amber-400 transition-colors flex items-center gap-1 group cursor-pointer"
                  >
                    Login di sini
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              )}
            </div>
            
            <p className="text-center text-[10px] text-slate-600 uppercase tracking-widest pt-4">
              © 2026 PT Integrasi Data Nusantara
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Feature Highlights */}
        <div className="hidden lg:flex flex-1 flex-col justify-center px-12 xl:px-24 py-12 relative overflow-hidden">
          
          <div className="max-w-3xl w-full mx-auto space-y-12">
            
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                Program Unggulan
              </div>
              <h2 className="text-4xl xl:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 leading-tight">
                Standar Baru Manajemen <br /> Pendidikan Era Digital.
              </h2>
              <p className="text-lg text-slate-400 max-w-xl leading-relaxed">
                Platform pembelajaran intensif 4 hari dengan konsep 7-Eleven. Dirancang khusus untuk Pengurus Yayasan, Kepala Sekolah, dan Guru IT.
              </p>
            </div>

            {classes && classes.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {classes.map((cls, idx) => (
                  <div key={cls.id} className="group relative p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 transition-all duration-500 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative z-10 space-y-4">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform duration-500">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-100 text-lg mb-1">{cls.nama_kelas}</h3>
                        <p className="text-sm font-medium text-amber-400/90 mb-3">{cls.tagline}</p>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {cls.deskripsi_singkat}
                        </p>
                      </div>
                      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs">
                        <span className="text-slate-500">Trainer</span>
                        <span className="font-semibold text-slate-300">{cls.trainer_utama}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 opacity-50">
                {/* Fallback empty states if classes are not loaded yet to maintain layout balance */}
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/5 animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-5 w-3/4 bg-white/5 rounded-lg animate-pulse" />
                      <div className="h-4 w-1/2 bg-white/5 rounded-lg animate-pulse" />
                      <div className="h-3 w-full bg-white/5 rounded-lg animate-pulse mt-4" />
                      <div className="h-3 w-5/6 bg-white/5 rounded-lg animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            
          </div>
        </div>
      </div>
      
      <RegistrationModal 
        isOpen={isRegModalOpen} 
        onClose={() => setIsRegModalOpen(false)} 
        batches={batches} 
      />
    </div>
  );
};


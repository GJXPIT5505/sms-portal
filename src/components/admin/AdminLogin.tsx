import React, { useState } from 'react';
import { Shield, Lock, User, ArrowLeft, AlertCircle, KeyRound, CheckCircle2 } from 'lucide-react';

import { AdminItem } from '../../types';

interface AdminLoginProps {
  admins: AdminItem[];
  onLoginSuccess: () => void;
  onBackToParticipant: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  admins,
  onLoginSuccess,
  onBackToParticipant,
}) => {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const { api } = await import('../../api');
      const res = await api.post<{ success: boolean; token?: string }>('/api/auth/admin', {
        username: username.trim(),
        password,
      });
      
      if (res.success && res.token) {
        localStorage.setItem('sms_admin_token', res.token);
        onLoginSuccess();
      } else {
        setErrorMsg('Username atau password admin salah!');
      }
    } catch (e) {
      setErrorMsg('Username atau password admin salah!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 relative">
      {/* Background Decorative Blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full space-y-8 bg-slate-900/90 border border-amber-500/30 p-8 rounded-2xl shadow-2xl backdrop-blur-md relative z-10">
        
        {/* Back Button to Participant Portal */}
        <button
          onClick={onBackToParticipant}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Portal Peserta</span>
        </button>

        {/* Header Branding */}
        <div className="text-center space-y-3">
          <img
            src="/logo_sms_new.png"
            alt="Logo SMS Admin"
            className="w-24 h-24 object-contain mx-auto filter drop-shadow-lg transition-transform hover:scale-105 duration-300"
          />

          <div>
            <span className="px-3 py-1 rounded-full bg-[#8A9A86]/20 text-[#A3B29F] text-xs font-bold border border-[#8A9A86]/30 uppercase tracking-widest">
              Control Panel Tim SMS
            </span>
            <h2 className="text-2xl font-black text-white mt-2">
              Login Admin SMS
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Masuk ke dashboard pengelola pelatihan & manajemen kelas SMS IDN
            </p>
          </div>
        </div>

        {/* Removed Demo Credentials Hint Box */}

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Username Admin
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username admin"
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-all font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password admin"
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-all font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span>Sedang Verifikasi...</span>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>Masuk Dashboard Admin</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <p className="text-[11px] text-slate-500">
            &copy; 2026 SMS IDN Control Panel. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
};

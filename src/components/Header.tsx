import React from 'react';
import { ParticipantItem, ClassItem } from '../types';
import { LogOut, User, GraduationCap, ShieldCheck, KeyRound, Shield } from 'lucide-react';

interface HeaderProps {
  participant: ParticipantItem | null;
  enrolledClass: ClassItem | null;
  isAdminMode?: boolean;
  onLogout: () => void;
  onOpenUnlockModal: () => void;
  onOpenAdminMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  participant,
  enrolledClass,
  isAdminMode,
  onLogout,
  onOpenUnlockModal,
  onOpenAdminMode,
}) => {
  return (
    <header className="bg-[#181513] border-b border-[#C87A4B]/30 text-white sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <img
              src="/logo_sms_new.png"
              alt="Logo Sekolah Mengelola Sekolah"
              className="w-10 h-10 object-contain shrink-0 filter drop-shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white">
                  SMS Portal
                </span>
                <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#8A9A86]/20 text-[#A3B29F] font-bold border border-[#8A9A86]/40">
                  Yayasan IDN
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden md:block">
                Sekolah Mengelola Sekolah — Program Pelatihan Management Sekolah
              </p>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Admin Toggle Button */}
            {!isAdminMode && (
              <button
                onClick={onOpenAdminMode}
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#C87A4B]/20 hover:bg-[#C87A4B]/30 text-[#D88A58] border border-[#C87A4B]/40 transition-all cursor-pointer shadow-sm"
                title="Akses Dashboard Admin / Tim SMS"
              >
                <Shield className="w-3.5 h-3.5 text-[#D88A58]" />
                <span className="hidden sm:inline">Portal Admin</span>
              </button>
            )}

            {/* Logged in Participant Info or Actions */}
            {participant ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden md:flex flex-col items-end text-right">
                  <div className="flex items-center gap-1.5 font-medium text-xs text-slate-200">
                    <User className="w-3.5 h-3.5 text-[#D88A58]" />
                    <span>{participant.nama}</span>
                  </div>
                </div>

                {/* Unlock Class Token Button */}
                <button
                  onClick={onOpenUnlockModal}
                  className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#C87A4B]/10 hover:bg-[#C87A4B]/20 text-[#D88A58] border border-[#C87A4B]/30 transition-all cursor-pointer"
                  title="Masukkan Token Unlock Kelas Lain"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unlock Kelas</span>
                </button>

                {/* Logout Button */}
                <button
                  onClick={onLogout}
                  className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </div>
            ) : (
              !isAdminMode && (
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#A3B29F] font-medium bg-[#8A9A86]/20 px-3 py-1.5 rounded-full border border-[#8A9A86]/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#A3B29F]" />
                  <span>Peserta & Admin</span>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </header>
  );
};


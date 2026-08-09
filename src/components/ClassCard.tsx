import React from 'react';
import { ClassItem } from '../types';
import { ShieldCheck, Lock, KeyRound, ChevronRight, UserCheck, Eye } from 'lucide-react';

interface ClassCardProps {
  cls: ClassItem;
  isEnrolled: boolean;
  isUnlocked: boolean;
  isSelected: boolean;
  onSelectClass: (classId: string) => void;
  onOpenUnlockModal: (classId?: string) => void;
}

export const ClassCard: React.FC<ClassCardProps> = ({
  cls,
  isEnrolled,
  isUnlocked,
  isSelected,
  onSelectClass,
  onOpenUnlockModal,
}) => {
  const isAccessible = isEnrolled || isUnlocked;

  return (
    <div
      className={`rounded-2xl border p-5 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
        isSelected
          ? 'bg-slate-900 border-amber-400 shadow-xl shadow-amber-500/10 ring-2 ring-amber-400/30'
          : isAccessible
          ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          : 'bg-slate-950/80 border-slate-900 hover:border-amber-500/40 opacity-85'
      }`}
      onClick={() => {
        if (isAccessible) {
          onSelectClass(cls.id);
        } else {
          onOpenUnlockModal(cls.id);
        }
      }}
    >
      {/* Top Status Tag */}
      <div>
        <div className="flex items-center justify-between mb-2">
          {isEnrolled ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Kelas Utama Anda</span>
            </span>
          ) : isUnlocked ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>Akses Token Unlocked</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800/90 text-amber-400/90 border border-amber-500/30">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Terkunci</span>
            </span>
          )}

          {isSelected && (
            <span className="text-[10px] font-bold tracking-wider uppercase text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
              Aktif Dilihat
            </span>
          )}
        </div>

        {/* Class Title & Tagline */}
        <h3 className="text-lg font-extrabold text-white group-hover:text-amber-300 transition-colors">
          {cls.nama_kelas}
        </h3>
        <p className="text-xs font-semibold text-amber-300/90 mt-0.5">
          {cls.tagline}
        </p>

        {/* Short Description Preview */}
        <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
          {cls.deskripsi_singkat}
        </p>
      </div>

      {/* Footer / Action State */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <div className="text-[11px] text-slate-400 flex items-center gap-1">
          <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate max-w-[130px] sm:max-w-[150px]">{cls.trainer_utama}</span>
        </div>

        <div className="text-xs font-bold flex items-center gap-1">
          {isAccessible ? (
            <span className="text-amber-400 flex items-center gap-1">
              <span>Lihat Materi</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          ) : (
            <span className="text-amber-300/90 hover:text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 flex items-center gap-1">
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Unlock Token</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

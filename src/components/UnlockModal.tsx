import React, { useState, useEffect } from 'react';
import { mockClasses, mockParticipants, mockBatches, UNLOCK_TOKENS_MAPPING } from '../data/mockData';
import { KeyRound, X, CheckCircle, AlertCircle, Sparkles, Lock, MessageCircle, ArrowRight, UserCheck, BookOpen } from 'lucide-react';

interface UnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetClassId?: string | null;
  unlockedClasses: string[];
  onUnlockClass: (classId: string) => void;
}

export const UnlockModal: React.FC<UnlockModalProps> = ({
  isOpen,
  onClose,
  targetClassId,
  unlockedClasses,
  onUnlockClass,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(targetClassId || 'sms-it');
  const [tokenInput, setTokenInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (targetClassId) {
      setSelectedClassId(targetClassId);
    } else {
      // Find first locked class
      const locked = mockClasses.find((c) => !unlockedClasses.includes(c.id));
      if (locked) setSelectedClassId(locked.id);
    }
  }, [targetClassId, isOpen, unlockedClasses]);

  if (!isOpen) return null;

  const currentClass = mockClasses.find((c) => c.id === selectedClassId) || mockClasses[0];

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const inputClean = tokenInput.trim().toUpperCase();
    if (!inputClean) {
      setStatusMsg({ type: 'error', text: 'Silakan masukkan kode token unlock terlebih dahulu.' });
      return;
    }

    // 1. Check direct UNLOCK_TOKENS_MAPPING
    const matchedPreset = UNLOCK_TOKENS_MAPPING[inputClean];
    let classToUnlock: string | null = null;

    if (matchedPreset) {
      classToUnlock = matchedPreset.class_id;
    } else {
      // 2. Check mockParticipants personal tokens registered in that class
      const foundParticipant = mockParticipants.find((p) => {
        const batch = mockBatches.find((b) => b.id === p.batch_id);
        const pToken = p.token_pribadi.trim().toUpperCase();
        return pToken === inputClean || pToken.replace(/[^A-Z0-9]/g, '') === inputClean.replace(/[^A-Z0-9]/g, '');
      });

      if (foundParticipant) {
        const pBatch = mockBatches.find((b) => b.id === foundParticipant.batch_id);
        if (pBatch) {
          classToUnlock = pBatch.class_id;
        }
      } else {
        // 3. Fallback format check for SMS-XXX tokens
        if (inputClean.startsWith('SMS-MNJ')) classToUnlock = 'sms-manajemen';
        else if (inputClean.startsWith('SMS-KPK')) classToUnlock = 'sms-kepsek';
        else if (inputClean.startsWith('SMS-IT')) classToUnlock = 'sms-it';
        else if (inputClean.startsWith('SMS-AI')) classToUnlock = 'sms-ai';
      }
    }

    if (classToUnlock) {
      if (unlockedClasses.includes(classToUnlock)) {
        const unlockedClassName = mockClasses.find((c) => c.id === classToUnlock)?.nama_kelas || 'Kelas ini';
        setStatusMsg({
          type: 'error',
          text: `${unlockedClassName} sudah terbuka/unlocked di akun Anda.`,
        });
      } else {
        onUnlockClass(classToUnlock);
        const targetName = mockClasses.find((c) => c.id === classToUnlock)?.nama_kelas || 'Kelas';
        setStatusMsg({
          type: 'success',
          text: `Selamat! Akses materi ${targetName} berhasil terbuka!`,
        });
        setTokenInput('');
      }
    } else {
      setStatusMsg({
        type: 'error',
        text: 'Token tidak valid. Pastikan Anda memasukkan token peserta resmi untuk kelas ini atau kode promo yang tepat.',
      });
    }
  };

  // WhatsApp CTA Link formatting
  const waText = encodeURIComponent(`Halo Kak Gilang, saya mau daftar ${currentClass.nama_kelas}`);
  const waUrl = `https://wa.me/6285172449141?text=${waText}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-xl w-full p-6 text-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5 pr-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-bold shadow-md shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Unlock Akses Kelas SMS</h3>
            <p className="text-xs text-slate-400">
              Masukkan token khusus peserta untuk membuka materi kelas lainnya.
            </p>
          </div>
        </div>

        {/* Target Class Selection Dropdown / Selector */}
        <div className="mb-5 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <label className="block text-xs font-bold text-amber-300">
            Pilih Kelas Target yang Ingin Di-unlock:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {mockClasses.map((cls) => {
              const isUnlocked = unlockedClasses.includes(cls.id);
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    setSelectedClassId(cls.id);
                    setStatusMsg(null);
                  }}
                  className={`text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                    selectedClassId === cls.id
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : isUnlocked
                      ? 'bg-slate-900 border-slate-800 text-emerald-400'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{cls.nama_kelas}</span>
                    {isUnlocked && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Current Class Overview Preview */}
          <div className="pt-3 border-t border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>{currentClass.nama_kelas} — {currentClass.tagline}</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {currentClass.deskripsi_singkat}
            </p>
            <div className="text-[10px] text-amber-300 font-medium flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-amber-400" />
              <span>Trainer Utama: {currentClass.trainer_utama}</span>
            </div>
          </div>
        </div>

        {/* Status Alert Message */}
        {statusMsg && (
          <div
            className={`mb-4 p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
              statusMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleUnlock} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1">
              Masukkan Token Peserta untuk {currentClass.nama_kelas}:
            </label>
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder={`Contoh Token: UNLOCK-${currentClass.id.replace('sms-', '').toUpperCase()} atau SMS-XXXX-XXXX`}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400 uppercase font-mono placeholder-slate-600"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              *Masukkan kode token unlock promo atau token peserta yang sudah terdaftar di kelas ini.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>Proses Unlock Kelas {currentClass.nama_kelas}</span>
          </button>
        </form>

        {/* Demo Token Suggestions */}
        <div className="mt-5 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
          <div className="text-[11px] font-bold text-amber-300 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Uji Coba Cepat (Klik Token Promo Di Bawah):</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {Object.entries(UNLOCK_TOKENS_MAPPING).map(([code, info]) => {
              const isUnlocked = unlockedClasses.includes(info.class_id);
              return (
                <button
                  key={code}
                  disabled={isUnlocked}
                  type="button"
                  onClick={() => {
                    setSelectedClassId(info.class_id);
                    setTokenInput(code);
                  }}
                  className={`text-left p-2 rounded-lg border text-[11px] transition-all cursor-pointer ${
                    isUnlocked
                      ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-slate-900 border-slate-800 hover:border-amber-500/40 text-slate-200'
                  }`}
                >
                  <div className="font-mono text-amber-400 font-bold">{code}</div>
                  <div className="text-[10px] text-slate-400">
                    {info.class_nama} {isUnlocked && '(Sudah Terbuka)'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* WhatsApp Promotion CTA */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 bg-gradient-to-r from-amber-500/10 via-slate-900 to-amber-500/5 p-4 rounded-xl border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>Belum punya token?</span>
            </h4>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Daftar Kelas <strong className="text-amber-200">{currentClass.nama_kelas}</strong> sekarang untuk mendapatkan token resmi & akses seluruh materi.
            </p>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Daftar {currentClass.nama_kelas}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </div>
  );
};

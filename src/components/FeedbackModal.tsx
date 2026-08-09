import React, { useState } from 'react';
import { ClassItem, FeedbackItem } from '../types';
import { X, Star, Send, CheckCircle, MessageSquare, ShieldCheck, Sparkles, Heart } from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedClass: ClassItem;
  batchId: string;
  participantId: string;
  onSubmitFeedback: (newFeedback: FeedbackItem) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  selectedClass,
  batchId,
  participantId,
  onSubmitFeedback,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [pesan, setPesan] = useState<string>('');
  const [isAnon, setIsAnon] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const ratingLabels: Record<number, string> = {
    1: 'Sangat Perlu Perbaikan',
    2: 'Cukup',
    3: 'Baik',
    4: 'Sangat Baik',
    5: 'Luar Biasa & Sangat Bermanfaat!',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newFb: FeedbackItem = {
      id: `fb-${Date.now()}`,
      participant_id: isAnon ? null : participantId,
      class_id: selectedClass.id,
      batch_id: batchId,
      rating,
      pesan: pesan.trim(),
      tanggal: new Date().toISOString().split('T')[0],
    };

    onSubmitFeedback(newFb);
    setIsSuccess(true);

    setTimeout(() => {
      setIsSuccess(false);
      setPesan('');
      setIsAnon(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-lg w-full p-6 text-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto">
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
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Kasih Masukan untuk Kelas Ini</h3>
            <p className="text-xs text-amber-300 font-medium">
              {selectedClass.nama_kelas} — SMS IDN
            </p>
          </div>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-4 animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 shadow-lg">
              <CheckCircle className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-white">Terima Kasih atas Masukan Anda!</h4>
              <p className="text-xs text-slate-300 max-w-xs mx-auto">
                Kritik dan saran Anda sangat berharga untuk peningkatan kualitas kelas <strong className="text-amber-300">{selectedClass.nama_kelas}</strong> berikutnya.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-[11px] text-amber-400 font-medium">
              <Heart className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>Tim SMS IDN Mengapresiasi Partisipasi Anda</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Class Badge Note */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span>Target Kelas:</span>
                <span className="font-bold text-amber-400">{selectedClass.nama_kelas}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Form feedback ini selalu terbuka untuk Anda memberikan evaluasi kapan saja.
              </p>
            </div>

            {/* Rating Stars */}
            <div>
              <label className="block text-xs font-bold text-amber-200 mb-2">
                Rating Kepuasan Kelas (1 - 5 Bintang):
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 text-amber-400 hover:scale-125 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= (hoverRating || rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-semibold text-amber-400 mt-1.5">
                {ratingLabels[hoverRating || rating]}
              </div>
            </div>

            {/* Kritik & Saran Textarea */}
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                Kritik & Saran untuk Kelas Ini (Opsional / Boleh Kosong):
              </label>
              <textarea
                rows={4}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Tuliskan pendapat Anda tentang penyampaian trainer, kualitas materi, sarana, atau saran perbaikan..."
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-all leading-relaxed"
              />
            </div>

            {/* Anonymous Checkbox */}
            <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl">
              <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnon}
                  onChange={(e) => setIsAnon(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-amber-400 cursor-pointer"
                />
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold">Kirim sebagai Anonim</span>
                </div>
              </label>
              <p className="text-[10px] text-slate-400 mt-1 pl-6">
                Jika dicentang, nama dan identitas Anda tidak akan disimpan dalam data masukan.
              </p>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Masukan</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

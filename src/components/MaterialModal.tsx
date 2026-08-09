import React from 'react';
import { MaterialItem } from '../types';
import { X, FileText, Presentation, Video, ExternalLink, Download, ExternalLink as OpenNewTabIcon, Sparkles } from 'lucide-react';

interface MaterialModalProps {
  material: MaterialItem | null;
  onClose: () => void;
}

export const MaterialModal: React.FC<MaterialModalProps> = ({ material, onClose }) => {
  if (!material) return null;

  const getIcon = () => {
    switch (material.tipe) {
      case 'pdf':
        return <FileText className="w-6 h-6 text-red-400" />;
      case 'slide':
        return <Presentation className="w-6 h-6 text-amber-400" />;
      case 'video':
        return <Video className="w-6 h-6 text-blue-400" />;
      case 'link':
        return <ExternalLink className="w-6 h-6 text-emerald-400" />;
    }
  };

  const getBadgeColor = () => {
    switch (material.tipe) {
      case 'pdf':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'slide':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'video':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'link':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-3xl w-full p-6 text-slate-100 shadow-2xl relative flex flex-col max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-3 mb-4 pr-8">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
            {getIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${getBadgeColor()}`}>
                {material.tipe.toUpperCase()}
              </span>
              <span className="text-xs text-amber-300 font-medium">
                Hari Ke-{material.hari_ke} (Sesi {material.urutan_sesi})
              </span>
            </div>
            <h3 className="text-lg font-bold text-white">{material.judul}</h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 mb-4 leading-relaxed">
          {material.deskripsi}
        </p>

        {/* Interactive Viewer / Preview Box */}
        <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden p-4 min-h-[220px] flex flex-col items-center justify-center text-center space-y-4">
          {material.tipe === 'pdf' || material.tipe === 'slide' ? (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                {getIcon()}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Pratinjau Dokumen Ready</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Dokumen materi pelatihan format <span className="uppercase text-amber-300">{material.tipe}</span> siap diunduh atau dibuka langsung di pembaca dokumen Anda.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <a
                  href={material.url_file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download / Buka Dokumen</span>
                </a>
              </div>
            </div>
          ) : material.tipe === 'video' ? (
            <div className="space-y-3 w-full">
              <div className="aspect-video bg-slate-900 border border-slate-800 rounded-xl flex flex-col items-center justify-center p-6 space-y-2">
                <Video className="w-12 h-12 text-blue-400 animate-pulse" />
                <span className="text-xs font-semibold text-slate-200">Video Rekaman Sesi Training</span>
                <span className="text-[11px] text-slate-400">Klik tombol di bawah untuk memutar rekaman full HD di tab baru</span>
              </div>
              <a
                href={material.url_file}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-400 text-slate-950 transition-all shadow-lg cursor-pointer"
              >
                <OpenNewTabIcon className="w-4 h-4" />
                <span>Putar Rekaman Video (Tab Baru)</span>
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                <ExternalLink className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Tautan Eksternal / Template Workspace</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  Materi ini menggunakan tautan interaktif (Google Drive / Spreadsheet / Thunkable Project).
                </p>
              </div>
              <a
                href={material.url_file}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg cursor-pointer"
              >
                <OpenNewTabIcon className="w-4 h-4" />
                <span>Buka Tautan Workspace</span>
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Hak Cipta Pelatihan SMS IDN</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

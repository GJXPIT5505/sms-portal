import React from 'react';
import { MaterialItem } from '../types';
import { FileText, Presentation, Video, ExternalLink, Lock, Clock, Download, Eye } from 'lucide-react';

interface MaterialCardProps {
  material: MaterialItem;
  isUnlocked: boolean;
  onOpenUnlockModal: () => void;
  onOpenMaterialModal: (material: MaterialItem) => void;
}

export const MaterialCard: React.FC<MaterialCardProps> = ({
  material,
  isUnlocked,
  onOpenUnlockModal,
  onOpenMaterialModal,
}) => {
  const getBadgeType = (tipe: MaterialItem['tipe']) => {
    switch (tipe) {
      case 'pdf':
        return {
          icon: <FileText className="w-4 h-4 text-red-400" />,
          label: 'PDF Document',
          bg: 'bg-red-500/10 text-red-300 border-red-500/20',
        };
      case 'slide':
        return {
          icon: <Presentation className="w-4 h-4 text-amber-400" />,
          label: 'Slide Presentasi',
          bg: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
        };
      case 'video':
        return {
          icon: <Video className="w-4 h-4 text-blue-400" />,
          label: 'Rekaman Video',
          bg: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
        };
      case 'link':
        return {
          icon: <ExternalLink className="w-4 h-4 text-emerald-400" />,
          label: 'Tautan Workspace',
          bg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
        };
    }
  };

  const badge = getBadgeType(material.tipe);

  return (
    <div className={`relative rounded-2xl border transition-all ${
      isUnlocked
        ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/30'
        : 'bg-slate-950/60 border-slate-900 opacity-75'
    } p-5 shadow-lg`}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          {/* Header Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${badge.bg}`}>
              {badge.icon}
              <span>{badge.label}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800 text-slate-300 text-xs font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Hari Ke-{material.hari_ke} (Sesi {material.urutan_sesi})</span>
            </span>
          </div>

          {/* Title */}
          <h4 className="text-base font-bold text-white leading-snug">
            {material.judul}
          </h4>

          {/* Description */}
          <p className="text-xs text-slate-300 leading-relaxed">
            {material.deskripsi}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="sm:self-center shrink-0 flex items-center gap-2">
          {isUnlocked ? (
            <>
              <button
                onClick={() => onOpenMaterialModal(material)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all shadow-md cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Buka / Pratinjau</span>
              </button>

              <a
                href={material.url_file}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
                title="Buka / Download di Tab Baru"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">Download</span>
              </a>
            </>
          ) : (
            <button
              onClick={onOpenUnlockModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/20 transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Unlock Kelas</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

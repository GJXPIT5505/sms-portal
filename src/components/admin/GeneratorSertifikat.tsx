import React, { useState, useRef, useEffect } from 'react';
import { ParticipantItem, ClassItem, BatchItem } from '../../types';
import jsPDF from 'jspdf';
import { api } from '../../api';
import {
  Award,
  CheckCircle2,
  Upload,
  Move,
  CheckSquare,
  Square,
  Sparkles,
  RefreshCw,
  FileText,
  Sliders,
  ArrowRight,
  Eye,
  ImageIcon,
  Users,
  Layers,
  Calendar,
  Search,
  ChevronRight,
} from 'lucide-react';

interface GeneratorSertifikatProps {
  participants: ParticipantItem[];
  classes: ClassItem[];
  batches: BatchItem[];
  onUpdateParticipantStatus: (
    participantId: string,
    status: 'sudah' | 'belum',
    nomorCert?: string
  ) => void;
  onUpdateBatch?: (updatedBatch: BatchItem) => void;
  onNavigateToPeserta?: () => void;
}

interface TextPosition {
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  fontSize: number; // in px
  color: string;
  isBold: boolean;
}

interface ElementPositions {
  nama: TextPosition;
  kelas: TextPosition;
  tanggal: TextPosition;
  nomor: TextPosition;
}

export const GeneratorSertifikat: React.FC<GeneratorSertifikatProps> = ({
  participants,
  classes,
  batches,
  onUpdateParticipantStatus,
  onUpdateBatch,
  onNavigateToPeserta,
}) => {
  // 1. Batch Selection State
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    batches[0]?.id || ''
  );

  // Filter participants by selected batch
  const filteredParticipants = participants.filter((p) => {
    if (!selectedBatchId || selectedBatchId === 'all') return true;
    return p.batch_id === selectedBatchId;
  });

  const selectedBatch = batches.find((b) => b.id === selectedBatchId);
  const selectedClass = selectedBatch
    ? classes.find((c) => c.id === selectedBatch.class_id)
    : classes[0];

  // 2. Selected Participants for Bulk Generation State
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<
    string[]
  >([]);

  // Toggle selection for all filtered participants
  const isAllSelected =
    filteredParticipants.length > 0 &&
    filteredParticipants.every((p) => selectedParticipantIds.includes(p.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      // Unselect all in current batch
      setSelectedParticipantIds((prev) =>
        prev.filter((id) => !filteredParticipants.some((p) => p.id === id))
      );
    } else {
      // Select all in current batch
      const currentIds = filteredParticipants.map((p) => p.id);
      setSelectedParticipantIds((prev) =>
        Array.from(new Set([...prev, ...currentIds]))
      );
    }
  };

  const handleToggleSelectParticipant = (id: string) => {
    setSelectedParticipantIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Participant currently highlighted for canvas live preview
  const [previewParticipantId, setPreviewParticipantId] = useState<
    string | null
  >(filteredParticipants[0]?.id || participants[0]?.id || null);

  const activePreviewParticipant =
    participants.find((p) => p.id === previewParticipantId) ||
    filteredParticipants[0] ||
    participants[0];

  const [templateImageUrl, setTemplateImageUrl] = useState<string | null>(null);
  const [isUploadingTemplate, setIsUploadingTemplate] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedBatch?.url_template_sertifikat) {
      let url = selectedBatch.url_template_sertifikat;
      if (url.includes('#pos=')) {
        const parts = url.split('#pos=');
        url = parts[0];
        try {
          const loadedPos = JSON.parse(decodeURIComponent(parts[1]));
          setPositions(loadedPos);
        } catch (e) {
          console.error('Failed to load positions from URL hash', e);
        }
      } else if (selectedBatch.template_positions) {
        try {
          const loadedPos = JSON.parse(selectedBatch.template_positions);
          setPositions(loadedPos);
        } catch (e) {
          console.error('Failed to load positions', e);
        }
      }
      setTemplateImageUrl(url);
    } else {
      setTemplateImageUrl(null);
    }
  }, [selectedBatchId, selectedBatch]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedBatch) {
      setIsUploadingTemplate(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await api.post<{url: string}>('/api/upload', formData);
        setTemplateImageUrl(res.url);
        
        // Save to batch
        await api.put(`/api/batches/${selectedBatch.id}`, {
          ...selectedBatch,
          url_template_sertifikat: res.url
        });
        
        // Also update local selectedBatch directly so we don't need a full reload
        selectedBatch.url_template_sertifikat = res.url;
      } catch (err: any) {
        alert('Gagal upload template: ' + err.message);
      } finally {
        setIsUploadingTemplate(false);
      }
    }
  };

  const handleResetTemplate = async () => {
    setTemplateImageUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (selectedBatch && selectedBatch.url_template_sertifikat) {
      try {
        await api.put(`/api/batches/${selectedBatch.id}`, {
          ...selectedBatch,
          url_template_sertifikat: null
        });
        selectedBatch.url_template_sertifikat = undefined;
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSavePositions = async () => {
    if (selectedBatch && onUpdateBatch) {
      const posStr = JSON.stringify(positions);
      let updatedUrl = selectedBatch.url_template_sertifikat || '';
      if (updatedUrl.includes('#pos=')) {
        updatedUrl = updatedUrl.split('#pos=')[0];
      }
      if (updatedUrl) {
        updatedUrl = `${updatedUrl}#pos=${encodeURIComponent(posStr)}`;
      }
      
      const updatedBatch: any = {
        ...selectedBatch,
        url_template_sertifikat: updatedUrl,
      };
      delete updatedBatch.template_positions; // Prevents DB "no such column" error
      
      onUpdateBatch(updatedBatch);
      selectedBatch.url_template_sertifikat = updatedUrl;
      alert('Konfigurasi posisi teks berhasil disimpan!');
    }
  };

  // 4. Position Controls State (X/Y percentages, font size, color)
  const [positions, setPositions] = useState<ElementPositions>({
    nama: { x: 50, y: 45, fontSize: 28, color: '#f59e0b', isBold: true },
    kelas: { x: 50, y: 58, fontSize: 16, color: '#fef3c7', isBold: false },
    tanggal: { x: 30, y: 78, fontSize: 13, color: '#cbd5e1', isBold: false },
    nomor: { x: 70, y: 78, fontSize: 13, color: '#fbbf24', isBold: true },
  });

  const [activeElementKey, setActiveElementKey] = useState<
    keyof ElementPositions
  >('nama');

  // Drag-and-drop state on canvas
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingKey, setDraggingKey] = useState<
    keyof ElementPositions | null
  >(null);

  // Scale state for responsive font size
  const [canvasScale, setCanvasScale] = useState(1);
  useEffect(() => {
    if (!canvasRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        // Assume 800px is the reference width for size 1.0 scale
        setCanvasScale(entries[0].contentRect.width / 800);
      }
    });
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, []);

  const handleCanvasMouseDown = (
    key: keyof ElementPositions,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    setActiveElementKey(key);
    setDraggingKey(key);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggingKey || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;

    const clampedX = Math.min(Math.max(Math.round(rawX), 5), 95);
    const clampedY = Math.min(Math.max(Math.round(rawY), 5), 95);

    setPositions((prev) => ({
      ...prev,
      [draggingKey]: {
        ...prev[draggingKey],
        x: clampedX,
        y: clampedY,
      },
    }));
  };

  const handleCanvasMouseUp = () => {
    setDraggingKey(null);
  };

  // Helper to convert month to Roman Numeral
  const getRomanMonth = (month: number) => {
    const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    return roman[month] || "";
  };

  // Helper for generating certificate number in requested format: [NOMOR_URUT]/SMSIDN/[KODE_KELAS]/[BULAN_ROMAWI]/[TAHUN]
  const generateFormattedCertNumber = (
    className?: string,
    sequenceNumber: number = 1
  ) => {
    let kodeKelas = 'UMUM';
    if (className) {
      const upper = className.toUpperCase();
      if (upper.includes('MANAJEMEN')) kodeKelas = 'MM';
      else if (upper.includes('AKUNTANSI')) kodeKelas = 'AKUNTANSI';
      else if (upper.includes('OPERASIONAL')) kodeKelas = 'OPERASIONAL';
      else if (upper.includes('KEPALA') || upper.includes('LEADERSHIP'))
        kodeKelas = 'KS';
      else if (upper.includes('AI')) kodeKelas = 'AI';
      else if (upper.includes('IT')) kodeKelas = 'IT';
      else {
        const withoutSMS = upper.replace('SMS', '').trim();
        const words = withoutSMS.split(' ').map((w) => w.replace(/[^A-Z]/g, ''));
        kodeKelas = words[0] || 'UMUM';
      }
    }
    const nomorUrut = String(sequenceNumber).padStart(3, '0');
    const date = new Date();
    const tahun = date.getFullYear();
    const bulan = getRomanMonth(date.getMonth() + 1);
    return `${nomorUrut}/SMSIDN/${kodeKelas}/${bulan}/${tahun}`;
  };

  // 5. Generation Process & Summary State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [currentGeneratingName, setCurrentGeneratingName] =
    useState<string>('');
  const [generationSummary, setGenerationSummary] = useState<{
    count: number;
    batchName: string;
    generatedList: { nama: string; noCert: string; kelas: string; tanggal: string }[];
  } | null>(null);

  // 6. Download PDF State
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  // 5. Generation Handler (With required TODO comment)
  const handleGenerateSertifikat = async () => {
    if (selectedParticipantIds.length === 0) return;

    setIsGenerating(true);
    setGenerationProgress(0);
    setGenerationSummary(null);

    if (selectedBatch && onUpdateBatch) {
      onUpdateBatch({
        ...selectedBatch,
        template_positions: JSON.stringify(positions),
      });
      // also update locally
      selectedBatch.template_positions = JSON.stringify(positions);
    }

    const selectedParticipantsList = participants.filter((p) =>
      selectedParticipantIds.includes(p.id)
    );

    const generatedResults: { nama: string; noCert: string; kelas: string; tanggal: string }[] = [];
    
    // Store current sequence number per class
    const nextSeqByClass: Record<string, number> = {};

    // Simulate batch generation progress
    for (let i = 0; i < selectedParticipantsList.length; i++) {
      const p = selectedParticipantsList[i];
      setCurrentGeneratingName(p.nama);

      // // TODO: Proses generate PDF asli menggunakan pdf-lib di Cloudflare Worker,
      // // hasil disimpan ke R2, lalu url_sertifikat di-update ke database D1
      
      const pBatch = batches.find((b) => b.id === p.batch_id);
      const pClass = pBatch
        ? classes.find((c) => c.id === pBatch.class_id)
        : undefined;

      let certNo = p.nomor_sertifikat;
      
      // Force regenerate if it's the old format (doesn't contain SMSIDN)
      if (certNo && !certNo.includes('SMSIDN')) {
        certNo = null;
      }

      if (!certNo && pClass) {
        if (!nextSeqByClass[pClass.id]) {
          // Initialize sequence number for this class based on past participants
          const classBatches = batches.filter(b => b.class_id === pClass.id).map(b => b.id);
          const certifiedParticipants = participants.filter(
            cp => classBatches.includes(cp.batch_id) && cp.nomor_sertifikat
          );
          let maxNumber = 0;
          for (const cp of certifiedParticipants) {
            if (!cp.nomor_sertifikat || !cp.nomor_sertifikat.includes('SMSIDN')) continue;
            const parts = cp.nomor_sertifikat.split('/');
            let numStr = parts[0];
            const num = parseInt(numStr, 10);
            if (!isNaN(num) && num > maxNumber && num < 10000) {
              maxNumber = num;
            }
          }
          nextSeqByClass[pClass.id] = maxNumber + 1;
        }

        certNo = generateFormattedCertNumber(pClass.nama_kelas, nextSeqByClass[pClass.id]);
        nextSeqByClass[pClass.id]++;
      }
      
      if (!certNo) certNo = generateFormattedCertNumber('UMUM', 1);

      // Simulate step delay
      await new Promise((res) => setTimeout(res, 400));

      // Update parent state
      onUpdateParticipantStatus(p.id, 'sudah', certNo);
      generatedResults.push({ 
        nama: p.nama, 
        noCert: `No: ${certNo}`, 
        kelas: pClass?.nama_kelas || 'Kelas SMS',
        tanggal: pBatch?.tanggal_mulai && pBatch?.tanggal_selesai 
          ? `Tanggal: ${pBatch.tanggal_mulai} s.d ${pBatch.tanggal_selesai}`
          : 'Tanggal Pelatihan'
      });

      const progress = Math.round(
        ((i + 1) / selectedParticipantsList.length) * 100
      );
      setGenerationProgress(progress);
    }

    setIsGenerating(false);
    setGenerationSummary({
      count: generatedResults.length,
      batchName: selectedBatch?.nama_batch || 'Batch SMS IDN',
      generatedList: generatedResults,
    });
  };

  const handleDownloadPDF = async () => {
    if (!generationSummary || generationSummary.generatedList.length === 0) return;
    if (!selectedBatch?.url_template_sertifikat) {
      alert('Template sertifikat belum diunggah.');
      return;
    }

    setIsDownloading(true);

    try {
      // Load template image
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.src = selectedBatch.url_template_sertifikat;
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Gagal memuat template gambar'));
      });

      const width = img.width;
      const height = img.height;

      // Initialize jsPDF with image dimensions (portrait or landscape based on width/height)
      const orientation = width > height ? 'l' : 'p';
      const pdf = new jsPDF({
        orientation: orientation,
        unit: 'px',
        format: [width, height],
      });

      // Ratio for font size scaling (preview is 800px wide)
      const scaleRatio = width / 800;

      for (let i = 0; i < generationSummary.generatedList.length; i++) {
        const item = generationSummary.generatedList[i];
        
        // Create canvas
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) continue;

        // Draw background
        ctx.drawImage(img, 0, 0, width, height);

        // Draw Texts
        const drawText = (key: keyof ElementPositions, text: string) => {
          const pos = positions[key];
          const x = (pos.x / 100) * width;
          const y = (pos.y / 100) * height;
          const fontSize = pos.fontSize * scaleRatio;
          
          let fontFamily = 'sans-serif';
          let outputText = text;
          if (key === 'nama' || key === 'kelas') {
            fontFamily = 'Georgia, "Times New Roman", serif';
            outputText = text.toUpperCase();
          } else if (key === 'nomor') {
            fontFamily = '"Courier New", Courier, monospace';
          } else {
            fontFamily = 'Arial, Helvetica, sans-serif';
          }
          
          ctx.font = `${pos.isBold ? 'bold' : 'normal'} ${fontSize}px ${fontFamily}`;
          ctx.fillStyle = pos.color;
          ctx.textAlign = 'center'; // Assuming center alignment as in preview
          ctx.textBaseline = 'middle';
          ctx.fillText(outputText, x, y);
        };

        drawText('nama', item.nama);
        drawText('kelas', item.kelas);
        drawText('tanggal', item.tanggal);
        drawText('nomor', item.noCert);

        // Add to PDF
        const imgData = canvas.toDataURL('image/jpeg', 1.0);
        
        if (i > 0) {
          pdf.addPage([width, height], orientation);
        }
        pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
      }

      pdf.save(`Sertifikat_${generationSummary.batchName.replace(/\\s+/g, '_')}.pdf`);

    } catch (err: any) {
      alert('Terjadi kesalahan saat mengunduh PDF: ' + err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fitur Admin SMS IDN</span>
          </div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Award className="w-7 h-7 text-amber-400" />
            <span>Generator & Designer Sertifikat Kelulusan</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Pilih batch, upload template latar belakang sertifikat, atur posisi
            teks secara visual, dan terbitkan nomor sertifikat resmi secara massal.
          </p>
        </div>

        {generationSummary && (
          <button
            onClick={onNavigateToPeserta}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer shrink-0"
          >
            <Users className="w-4 h-4" />
            <span>Lihat di Kelola Peserta</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* SUCCESS SUMMARY BANNER AFTER GENERATION */}
      {generationSummary && (
        <div className="bg-emerald-950/80 border-2 border-emerald-500/50 rounded-2xl p-6 shadow-2xl space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-emerald-200">
                  {generationSummary.count} Sertifikat Berhasil Dibuat & Diterbitkan!
                </h3>
                <p className="text-xs text-emerald-300/80 mt-0.5">
                  Sertifikat resmi untuk <strong className="text-white">{generationSummary.batchName}</strong> telah terdaftar di database SMS.
                </p>
              </div>
            </div>

            <button
              onClick={onNavigateToPeserta}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-md cursor-pointer transition-all shrink-0"
            >
              <Users className="w-4 h-4" />
              <span>Lihat di Kelola Peserta</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Download Buttons Section */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              className={`px-5 py-2.5 font-black rounded-xl text-xs flex items-center gap-2 shadow-md transition-all ${
                isDownloading
                  ? 'bg-emerald-500/50 text-emerald-900 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-slate-950 cursor-pointer'
              }`}
            >
              {isDownloading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Memproses PDF...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Download Semua Sertifikat (PDF)</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-4 border border-emerald-500/20 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Daftar Peserta & Nomor Sertifikat Terbit:
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-40 overflow-y-auto pr-1">
              {generationSummary.generatedList.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2 bg-slate-900/90 border border-slate-800 rounded-lg flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-white truncate max-w-[150px]">
                    {item.nama}
                  </span>
                  <span className="font-mono text-[10px] text-amber-300 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-500/30">
                    {item.noCert}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MAIN GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (4 Cols): Batch Selector & Participant Checkbox List */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* STEP 1: Select Batch */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                <span>1. Pilih Batch Pelatihan</span>
              </label>
              <span className="text-[10px] text-slate-400">
                {filteredParticipants.length} Peserta
              </span>
            </div>

            <select
              value={selectedBatchId}
              onChange={(e) => {
                setSelectedBatchId(e.target.value);
                setSelectedParticipantIds([]);
              }}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="all">-- Semua Batch SMS --</option>
              {batches.map((b) => {
                const c = classes.find((cls) => cls.id === b.class_id);
                const count = participants.filter((p) => p.batch_id === b.id).length;
                return (
                  <option key={b.id} value={b.id}>
                    {b.nama_batch} ({c?.nama_kelas || 'Kelas SMS'}) - {count} Peserta
                  </option>
                );
              })}
            </select>

            {selectedBatch && (
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs space-y-1">
                <div className="font-bold text-white flex items-center justify-between">
                  <span>{selectedClass?.nama_kelas}</span>
                  <span className="text-[10px] text-amber-300 font-mono">
                    {selectedBatch.tanggal_mulai} s.d {selectedBatch.tanggal_selesai}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Trainer: <strong className="text-slate-200">{selectedClass?.trainer_utama}</strong>
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: Participant Checkbox Selection List */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  <span>2. Pilih Peserta</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Centang peserta yang akan digenerate
                </p>
              </div>

              <button
                onClick={handleToggleSelectAll}
                className="flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20"
              >
                {isAllSelected ? (
                  <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>{isAllSelected ? 'Batal Semua' : 'Pilih Semua'}</span>
              </button>
            </div>

            {/* Selection Counter */}
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-slate-400">
                Terpilih:{' '}
                <strong className="text-amber-300 font-mono">
                  {selectedParticipantIds.length}
                </strong>{' '}
                dari {filteredParticipants.length} peserta
              </span>

              {selectedParticipantIds.length > 0 && (
                <button
                  onClick={() => setSelectedParticipantIds([])}
                  className="text-[10px] text-red-400 hover:underline cursor-pointer"
                >
                  Reset Pilihan
                </button>
              )}
            </div>

            {/* Participant Checkbox Scroll List */}
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {filteredParticipants.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Tidak ada peserta di batch ini.
                </div>
              ) : (
                filteredParticipants.map((p) => {
                  const isChecked = selectedParticipantIds.includes(p.id);
                  const isPreviewing = previewParticipantId === p.id;
                  const isSudah = p.status_sertifikat === 'sudah';

                  return (
                    <div
                      key={p.id}
                      onClick={() => setPreviewParticipantId(p.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                        isPreviewing
                          ? 'bg-slate-950 border-amber-500 shadow-md ring-1 ring-amber-500/50'
                          : 'bg-slate-950/60 border-slate-800 hover:bg-slate-950'
                      }`}
                    >
                      {/* Checkbox Input */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleSelectParticipant(p.id);
                        }}
                        className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-amber-400" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-600" />
                        )}
                      </button>

                      {/* Participant Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-white text-xs truncate">
                            {p.nama}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${
                              isSudah
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {isSudah ? 'Terbit' : 'Belum'}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {p.asal_yayasan_sekolah}
                        </div>
                        {isSudah && p.nomor_sertifikat && (
                          <div className="text-[9px] text-amber-300 font-mono mt-0.5">
                            {p.nomor_sertifikat}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* ACTION BUTTON: Generate Selected */}
            <button
              onClick={handleGenerateSertifikat}
              disabled={selectedParticipantIds.length === 0 || isGenerating}
              className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-xs shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                selectedParticipantIds.length === 0 || isGenerating
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/20'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Proses Generate ({generationProgress}%)...</span>
                </>
              ) : (
                <>
                  <Award className="w-4 h-4" />
                  <span>
                    Generate Sertifikat untuk ({selectedParticipantIds.length}) Peserta Terpilih
                  </span>
                </>
              )}
            </button>

            {/* Simulated Progress Indicator */}
            {isGenerating && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] text-amber-300 font-mono">
                  <span className="truncate max-w-[200px]">
                    Memproses: {currentGeneratingName}
                  </span>
                  <span>{generationProgress}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-amber-500/30">
                  <div
                    className="bg-amber-500 h-full transition-all duration-300"
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (8 Cols): Template Upload & Interactive Visual Position Editor Canvas */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* STEP 3 & 4: Template Upload & Text Position Control Panel */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
            
            {/* Top Toolbar: Template Upload & Field Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <span>3. Upload Template & Atur Posisi Teks</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Geser elemen langsung di preview canvas atau sesuaikan koordinat X/Y manual.
                </p>
              </div>

              {/* Upload & Reset Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="template-file-input"
                />
                <label
                  htmlFor="template-file-input"
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isUploadingTemplate 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 cursor-pointer'
                  }`}
                >
                  {isUploadingTemplate ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{isUploadingTemplate ? 'Mengunggah...' : 'Upload Custom Template'}</span>
                </label>

                {templateImageUrl && (
                  <button
                    onClick={handleResetTemplate}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-all"
                  >
                    Reset Template
                  </button>
                )}
                <button
                  onClick={handleSavePositions}
                  className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold cursor-pointer transition-all ml-auto"
                >
                  Simpan Konfigurasi Teks
                </button>
              </div>
            </div>

            {/* Position Controls Bar */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Pilih Elemen Teks yang Diatur:
              </div>

              {/* Element Selector Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { key: 'nama', label: 'Nama Peserta' },
                  { key: 'kelas', label: 'Nama Kelas' },
                  { key: 'tanggal', label: 'Tanggal' },
                  { key: 'nomor', label: 'No. Sertifikat' },
                ].map((item) => {
                  const k = item.key as keyof ElementPositions;
                  const isActive = activeElementKey === k;
                  return (
                    <button
                      key={k}
                      onClick={() => setActiveElementKey(k)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 shadow-md'
                          : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                      }`}
                    >
                      <span>{item.label}</span>
                      <Move className="w-3 h-3 opacity-60" />
                    </button>
                  );
                })}
              </div>

              {/* Controls for Active Field */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800/80">
                {/* Posisi X Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-300 font-semibold">
                    <span>Posisi Horizontal (X)</span>
                    <span className="text-amber-400 font-mono">
                      {positions[activeElementKey].x}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="95"
                    value={positions[activeElementKey].x}
                    onChange={(e) =>
                      setPositions((prev) => ({
                        ...prev,
                        [activeElementKey]: {
                          ...prev[activeElementKey],
                          x: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Posisi Y Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-300 font-semibold">
                    <span>Posisi Vertikal (Y)</span>
                    <span className="text-amber-400 font-mono">
                      {positions[activeElementKey].y}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="95"
                    value={positions[activeElementKey].y}
                    onChange={(e) =>
                      setPositions((prev) => ({
                        ...prev,
                        [activeElementKey]: {
                          ...prev[activeElementKey],
                          y: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Ukuran Font Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-300 font-semibold">
                    <span>Ukuran Font</span>
                    <span className="text-amber-400 font-mono">
                      {positions[activeElementKey].fontSize}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="48"
                    value={positions[activeElementKey].fontSize}
                    onChange={(e) =>
                      setPositions((prev) => ({
                        ...prev,
                        [activeElementKey]: {
                          ...prev[activeElementKey],
                          fontSize: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Warna Teks Selector */}
                <div className="space-y-1">
                  <div className="text-[11px] text-slate-300 font-semibold">
                    Warna Teks
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    {[
                      { color: '#f59e0b', label: 'Emas/Amber' },
                      { color: '#fef3c7', label: 'Krem' },
                      { color: '#ffffff', label: 'Putih' },
                      { color: '#fbbf24', label: 'Kuning' },
                      { color: '#090d16', label: 'Gelap' },
                    ].map((c) => (
                      <button
                        key={c.color}
                        onClick={() =>
                          setPositions((prev) => ({
                            ...prev,
                            [activeElementKey]: {
                              ...prev[activeElementKey],
                              color: c.color,
                            },
                          }))
                        }
                        className={`w-6 h-6 rounded-full border cursor-pointer transition-transform ${
                          positions[activeElementKey].color === c.color
                            ? 'scale-125 ring-2 ring-amber-400 border-white'
                            : 'border-slate-700 opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.color }}
                        title={c.label}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* PREVIEW CANVAS AREA */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  <span>Preview Latar & Posisi Sertifikat</span>
                </span>
                <span className="text-[11px] italic text-slate-500">
                  Tip: Drag tag posisi di atas sertifikat untuk menggeser.
                </span>
              </div>

              {/* Certificate Canvas Box */}
              <div
                ref={canvasRef}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                onMouseLeave={handleCanvasMouseUp}
                className={`relative w-full aspect-[16/10] bg-white rounded-2xl overflow-hidden shadow-2xl select-none ${!templateImageUrl ? 'border-4 border-double border-amber-500/40 bg-slate-950' : ''}`}
              >
                {/* Custom Uploaded Background Image OR Default Decorative Canvas */}
                {templateImageUrl ? (
                  <img
                    src={templateImageUrl}
                    alt="Template Sertifikat Custom"
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex flex-col justify-between border-2 border-amber-500/20 m-2 rounded-xl">
                    {/* Header Decorative Emblem */}
                    <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
                      <div className="flex items-center gap-2">
                        <img
                          src="/logo_sms_new.png"
                          alt="Logo SMS"
                          className="w-10 h-10 object-contain filter drop-shadow-md shrink-0"
                        />
                        <div>
                          <div className="text-xs font-black text-[#D88A58] uppercase tracking-widest">
                            SEKOLAH MENGELOLA SEKOLAH
                          </div>
                          <div className="text-[9px] text-slate-400 font-mono">
                            SMS IDN CERTIFICATION
                          </div>
                        </div>
                      </div>
                      <Award className="w-8 h-8 text-amber-500/40" />
                    </div>

                    <div className="text-center space-y-1 my-auto">
                      <h4 className="text-lg font-serif font-extrabold text-amber-200 uppercase tracking-widest">
                        SERTIFIKAT KELULUSAN
                      </h4>
                      <div className="text-[10px] text-slate-400 italic">
                        Diberikan secara resmi kepada:
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-amber-500/20 pt-4 text-[10px] text-slate-500">
                      <div>SEKOLAH MENGELOLA SEKOLAH (SMS IDN)</div>
                      <div className="italic font-serif text-amber-400/80">
                        Official Verified Certificate
                      </div>
                    </div>
                  </div>
                )}

                {/* OVERLAY DRAGGABLE TEXT ELEMENTS */}

                {/* 1. NAMA PESERTA */}
                <div
                  onMouseDown={(e) => handleCanvasMouseDown('nama', e)}
                  style={{
                    left: `${positions.nama.x}%`,
                    top: `${positions.nama.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: positions.nama.color,
                    fontSize: `${positions.nama.fontSize * canvasScale}px`,
                  }}
                  className={`absolute font-serif font-black uppercase tracking-wider whitespace-nowrap cursor-grab active:cursor-grabbing px-2 py-0.5 rounded transition-shadow ${
                    activeElementKey === 'nama'
                      ? 'ring-2 ring-amber-400 bg-amber-950/40 shadow-lg'
                      : 'hover:ring-1 hover:ring-amber-500/50'
                  }`}
                >
                  {activePreviewParticipant?.nama || 'NAMA PESERTA TERBILANG'}
                </div>

                {/* 2. NAMA KELAS */}
                <div
                  onMouseDown={(e) => handleCanvasMouseDown('kelas', e)}
                  style={{
                    left: `${positions.kelas.x}%`,
                    top: `${positions.kelas.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: positions.kelas.color,
                    fontSize: `${positions.kelas.fontSize * canvasScale}px`,
                  }}
                  className={`absolute font-serif font-black uppercase tracking-wider whitespace-nowrap cursor-grab active:cursor-grabbing px-2 py-0.5 rounded transition-shadow ${
                    activeElementKey === 'kelas'
                      ? 'ring-2 ring-amber-400 bg-amber-950/40 shadow-lg'
                      : 'hover:ring-1 hover:ring-amber-500/50'
                  }`}
                >
                  {selectedClass?.nama_kelas || 'Pelatihan Manajemen Sekolah'}
                </div>

                {/* 3. TANGGAL */}
                <div
                  onMouseDown={(e) => handleCanvasMouseDown('tanggal', e)}
                  style={{
                    left: `${positions.tanggal.x}%`,
                    top: `${positions.tanggal.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: positions.tanggal.color,
                    fontSize: `${positions.tanggal.fontSize * canvasScale}px`,
                  }}
                  className={`absolute font-sans whitespace-nowrap cursor-grab active:cursor-grabbing px-2 py-0.5 rounded transition-shadow ${
                    activeElementKey === 'tanggal'
                      ? 'ring-2 ring-amber-400 bg-amber-950/40 shadow-lg'
                      : 'hover:ring-1 hover:ring-amber-500/50'
                  }`}
                >
                  Tanggal: {selectedBatch?.tanggal_mulai && selectedBatch?.tanggal_selesai ? `${selectedBatch.tanggal_mulai} s.d ${selectedBatch.tanggal_selesai}` : '15-18 Juni 2026'}
                </div>

                {/* 4. NOMOR SERTIFIKAT */}
                <div
                  onMouseDown={(e) => handleCanvasMouseDown('nomor', e)}
                  style={{
                    left: `${positions.nomor.x}%`,
                    top: `${positions.nomor.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: positions.nomor.color,
                    fontSize: `${positions.nomor.fontSize * canvasScale}px`,
                  }}
                  className={`absolute font-mono font-bold whitespace-nowrap cursor-grab active:cursor-grabbing px-2 py-0.5 rounded transition-shadow ${
                    activeElementKey === 'nomor'
                      ? 'ring-2 ring-amber-400 bg-amber-950/40 shadow-lg'
                      : 'hover:ring-1 hover:ring-amber-500/50'
                  }`}
                >
                  No:{' '}
                  {activePreviewParticipant?.nomor_sertifikat ||
                    generateFormattedCertNumber(selectedClass?.nama_kelas, 1)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

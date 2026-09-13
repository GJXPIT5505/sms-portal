import React from 'react';
import { ParticipantItem, ClassItem, BatchItem } from '../types';
import { Award, Download, ShieldCheck, Clock, FileCheck, CheckCircle2, Printer, Sparkles, AlertCircle } from 'lucide-react';

interface CertificateSectionProps {
  participant: ParticipantItem;
  enrolledClass: ClassItem | null;
  enrolledBatch: BatchItem | null;
}

// TODO: Generate sertifikat asli akan menggunakan template dari admin (upload image/PDF) lalu di-overlay nama peserta otomatis menggunakan library pdf-lib di Cloudflare Worker

import html2canvas from 'html2canvas';

export const CertificateSection: React.FC<CertificateSectionProps> = ({
  participant,
  enrolledClass,
  enrolledBatch,
}) => {
  const isAvailable = participant.status_sertifikat === 'sudah';
  const certificateRef = React.useRef<HTMLDivElement>(null);

  // Scale state for responsive font size
  const [canvasScale, setCanvasScale] = React.useState(1);
  React.useEffect(() => {
    if (!certificateRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        // Assume 800px is the reference width for size 1.0 scale
        setCanvasScale(entries[0].contentRect.width / 800);
      }
    });
    observer.observe(certificateRef.current);
    return () => observer.disconnect();
  }, []);

  const handleDownload = async () => {
    if (participant.url_sertifikat && participant.url_sertifikat.startsWith('http') && !participant.url_sertifikat.includes('example.com')) {
      window.open(participant.url_sertifikat, '_blank');
      return;
    }

    if (certificateRef.current) {
      try {
        const canvas = await html2canvas(certificateRef.current, {
          scale: 2,
          useCORS: true,
          logging: false,
        });
        const image = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = `Sertifikat_${participant.nama.replace(/\s+/g, '_')}.png`;
        link.click();
      } catch (err) {
        console.error('Failed to generate image', err);
        window.print();
      }
    } else {
      window.print();
    }
  };

  let customTemplateUrl = enrolledBatch?.url_template_sertifikat || null;
  let customPositions: any = {
    nama: { x: 50, y: 45, fontSize: 28, color: '#f59e0b', isBold: true },
    kelas: { x: 50, y: 58, fontSize: 16, color: '#fef3c7', isBold: false },
    tanggal: { x: 30, y: 78, fontSize: 13, color: '#cbd5e1', isBold: false },
    nomor: { x: 70, y: 78, fontSize: 13, color: '#fbbf24', isBold: true },
  };

  if (customTemplateUrl) {
    if (customTemplateUrl.includes('#pos=')) {
      const parts = customTemplateUrl.split('#pos=');
      customTemplateUrl = parts[0]; // The actual image URL
      try {
        const encodedPos = parts[1];
        if (encodedPos) {
          customPositions = JSON.parse(decodeURIComponent(encodedPos));
        }
      } catch (e) {
        console.error('Failed to parse positions from URL hash', e);
      }
    } else if (enrolledBatch?.template_positions) {
      try {
        customPositions = JSON.parse(enrolledBatch.template_positions);
      } catch (e) {
        console.error(e);
      }
    }
  }

  return (
    <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 print:p-0 print:border-none print:shadow-none print:bg-transparent">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Portal Kelulusan
            </span>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded border ${
              isAvailable
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
            }`}>
              {isAvailable ? 'Sertifikat Terbit' : 'Dalam Proses'}
            </span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1 flex items-center gap-2.5">
            <Award className="w-6 h-6 text-amber-400" />
            <span>Sertifikat Saya</span>
          </h2>
        </div>

        {isAvailable && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Sertifikat</span>
            </button>
            
            <button
              onClick={() => window.print()}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-colors cursor-pointer border border-slate-700 hidden sm:flex items-center justify-center"
              title="Cetak Sertifikat"
            >
              <Printer className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        )}
      </div>

      {/* Main Certificate Content Area */}
      {isAvailable ? (
        <div className="space-y-6">
          {/* Certificate Canvas Card */}
          <div 
            ref={certificateRef}
            className={`relative rounded-2xl overflow-hidden print:border-slate-900 ${
              customTemplateUrl 
                ? 'shadow-2xl bg-white print:bg-transparent w-full aspect-[16/10] max-w-4xl mx-auto'
                : 'border-4 border-double border-amber-500/40 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 sm:p-12 shadow-2xl print:bg-white'
            }`}
          >
            {/* Background Elegant Watermark Ornaments (only for default template) */}
            {!customTemplateUrl && (
              <>
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
              </>
            )}

            {customTemplateUrl && (
              <img 
                src={customTemplateUrl} 
                alt="Template Sertifikat" 
                className="absolute inset-0 w-full h-full object-contain pointer-events-none" 
                crossOrigin="anonymous"
              />
            )}

            {customTemplateUrl && customPositions ? (
              /* CUSTOM TEMPLATE RENDER MODE */
              <div className="absolute inset-0 pointer-events-none">
                {/* 1. NAMA PESERTA */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${customPositions.nama.x}%`,
                    top: `${customPositions.nama.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: customPositions.nama.color,
                    WebkitTextFillColor: customPositions.nama.color,
                    fontSize: `${customPositions.nama.fontSize * canvasScale}px`,
                  }}
                  className="font-serif font-black uppercase tracking-wider whitespace-nowrap"
                >
                  {participant.nama}
                </div>

                {/* 2. NAMA KELAS */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${customPositions.kelas.x}%`,
                    top: `${customPositions.kelas.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: customPositions.kelas.color,
                    WebkitTextFillColor: customPositions.kelas.color,
                    fontSize: `${customPositions.kelas.fontSize * canvasScale}px`,
                  }}
                  className="font-bold uppercase tracking-widest"
                >
                  {enrolledClass?.nama_kelas || 'Pelatihan SMS IDN'}
                </div>

                {/* 3. TANGGAL PELAKSANAAN */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${customPositions.tanggal.x}%`,
                    top: `${customPositions.tanggal.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: customPositions.tanggal.color,
                    WebkitTextFillColor: customPositions.tanggal.color,
                    fontSize: `${customPositions.tanggal.fontSize * canvasScale}px`,
                  }}
                  className="font-semibold"
                >
                  {enrolledBatch?.tanggal_mulai} s.d {enrolledBatch?.tanggal_selesai}
                </div>

                {/* 4. NOMOR SERTIFIKAT */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${customPositions.nomor.x}%`,
                    top: `${customPositions.nomor.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: customPositions.nomor.color,
                    WebkitTextFillColor: customPositions.nomor.color,
                    fontSize: `${customPositions.nomor.fontSize * canvasScale}px`,
                  }}
                  className="font-mono tracking-widest font-bold uppercase"
                >
                  {participant.nomor_sertifikat || 'CERT/SMS/2026/001'}
                </div>
              </div>
            ) : (
              /* DEFAULT TEMPLATE RENDER MODE */
              <div className="border border-amber-500/30 p-6 sm:p-10 rounded-xl relative space-y-8 text-center bg-slate-950/60 backdrop-blur-sm">
                
                {/* Kop & Logo Header */}
                <div className="space-y-3 border-b border-[#C87A4B]/30 pb-6">
                  <div className="inline-flex items-center justify-center gap-4">
                    <img
                      src="/logo_sms_new.png"
                      alt="Logo SMS"
                      className="w-16 h-16 object-contain filter drop-shadow-md shrink-0"
                    />
                    <div className="text-left">
                      <h3 className="text-xl sm:text-2xl font-black tracking-wider text-[#D88A58] uppercase">
                        SEKOLAH MENGELOLA SEKOLAH
                      </h3>
                      <p className="text-[11px] text-slate-300 tracking-widest font-semibold uppercase">
                        SMS IDN — Yayasan, Sekolah & Pesantren Excellence
                      </p>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-[#D88A58]/90 tracking-widest uppercase">
                    Nomor Sertifikat: {participant.nomor_sertifikat || 'CERT/SMS/2026/001'}
                  </div>
                </div>

                {/* Certificate Title */}
                <div className="space-y-1">
                  <h4 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100 tracking-wide uppercase">
                    SERTIFIKAT KELULUSAN
                  </h4>
                  <p className="text-xs text-amber-300/90 tracking-widest font-mono uppercase">
                    CERTIFICATE OF COMPLETION
                  </p>
                </div>

                {/* Recipient Declaration */}
                <div className="space-y-3">
                  <p className="text-xs text-slate-300 italic font-serif">
                    Diberikan dengan penuh penghargaan dan kehormatan kepada:
                  </p>

                  {/* Participant Name (Uppercase & Elegant Typography) */}
                  <h3 className="text-2xl sm:text-4xl font-extrabold text-amber-400 tracking-wide uppercase font-serif py-2 border-b-2 border-amber-500/30 max-w-2xl mx-auto drop-shadow-md">
                    {participant.nama}
                  </h3>

                  <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed pt-2">
                    Telah sukses menyelesaikan dan lulus dalam seluruh rangkaian pelatihan intensif
                  </p>
                </div>

                {/* Course & Batch Details */}
                <div className="bg-slate-900/80 border border-amber-500/30 p-4 rounded-xl max-w-xl mx-auto space-y-1">
                  <div className="text-base sm:text-lg font-bold text-white uppercase">
                    {enrolledClass?.nama_kelas || 'Pelatihan SMS IDN'}
                  </div>
                  <div className="text-xs text-amber-300 font-semibold">
                    {enrolledBatch?.nama_batch || 'Batch Resmi'} — Konsep 7-Eleven (07.00 - 23.00 WIB)
                  </div>
                  <div className="text-[11px] text-slate-400 pt-1">
                    Diselenggarakan pada tanggal <strong className="text-slate-200">{enrolledBatch?.tanggal_mulai} s.d {enrolledBatch?.tanggal_selesai}</strong> di {enrolledBatch?.lokasi || 'IDN Training Center'}
                  </div>
                </div>

                {/* Signatures & Seal Placeholder */}
                <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-8 items-end max-w-2xl mx-auto border-t border-amber-500/20">
                  {/* Official Verification QR & Seal */}
                  <div className="flex flex-col items-center sm:items-start text-left space-y-2">
                    <div className="w-20 h-20 bg-slate-900 border-2 border-amber-500/40 rounded-xl p-2 flex items-center justify-center text-center shadow-inner">
                      <div className="text-[9px] font-mono text-amber-400 font-bold leading-tight">
                        VERIFIED<br />OFFICIAL<br />SMS IDN<br />2026
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Token Verifikasi: {participant.token_pribadi}
                    </div>
                  </div>

                  {/* Trainer / Founder Signature Placeholder */}
                  <div className="flex flex-col items-center sm:items-end text-right space-y-1">
                    <div className="h-12 flex items-end justify-center font-serif italic text-amber-300 text-lg font-bold border-b border-amber-400/50 px-6 pb-1">
                      {enrolledClass?.trainer_utama || 'Dedi Gunawan'}
                    </div>
                    <div className="text-xs font-bold text-white">
                      {enrolledClass?.trainer_utama || 'Dedi Gunawan'}
                    </div>
                    <div className="text-[10px] text-amber-300 font-semibold">
                      Master Trainer & Founder SMS IDN
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Download CTA Bar */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs print:hidden">
            <div className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Sertifikat resmi terverifikasi dan dapat digunakan sebagai bukti kelulusan pelatihan.</span>
            </div>
            
            <button
              onClick={handleDownload}
              className="shrink-0 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh File Sertifikat</span>
            </button>
          </div>
        </div>
      ) : (
        /* Certificate Pending State */
        <div className="p-8 sm:p-12 bg-slate-950/80 border border-slate-800 rounded-2xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 shadow-inner">
            <Clock className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="text-lg font-bold text-white">Sertifikat Belum Diterbitkan</h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              Sertifikat akan tersedia setelah pelatihan selesai dan diverifikasi oleh tim SMS.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap justify-center gap-4 text-xs text-slate-400 max-w-md mx-auto">
            <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Verifikasi Kehadiran 100%</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
              <FileCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Penyelesaian Tugas Praktek</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

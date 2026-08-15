import React, { useState } from 'react';
import { ClassItem, MaterialItem, BatchItem } from '../../types';
import {
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  FileText,
  Video,
  Presentation,
  Link2,
  Layers,
  Save,
  X,
  CheckCircle2,
  Clock,
  ExternalLink,
  Search,
  UploadCloud,
  Loader2,
} from 'lucide-react';
import { api } from '../../api';

interface KelolaKelasMateriProps {
  classes: ClassItem[];
  materials: MaterialItem[];
  batches: BatchItem[];
  onAddClass?: (newClass: ClassItem) => void;
  onUpdateClass?: (updatedClass: ClassItem) => void;
  onDeleteClass?: (id: string) => void;
  onAddMaterial: (newMat: MaterialItem) => void;
  onUpdateMaterial: (updatedMat: MaterialItem) => void;
  onDeleteMaterial: (materialId: string) => void;
}

export const KelolaKelasMateri: React.FC<KelolaKelasMateriProps> = ({
  classes,
  materials,
  batches,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || 'sms-manajemen');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterDay, setFilterDay] = useState<number | null>(null);

  // Form Modal / Inline State for Add/Edit Material
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);

  // Form Field States
  const [judul, setJudul] = useState<string>('');
  const [deskripsi, setDeskripsi] = useState<string>('');
  const [tipe, setTipe] = useState<'pdf' | 'slide' | 'video' | 'link'>('pdf');
  const [urlFile, setUrlFile] = useState<string>('');
  const [hariKe, setHariKe] = useState<number>(1);
  const [urutanSesi, setUrutanSesi] = useState<number>(1);
  const [batchIdTarget, setBatchIdTarget] = useState<string | null>(null);
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Form Modal for Class
  const [isClassFormOpen, setIsClassFormOpen] = useState<boolean>(false);
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [classNama, setClassNama] = useState<string>('');
  const [classTagline, setClassTagline] = useState<string>('');
  const [classDeskripsi, setClassDeskripsi] = useState<string>('');
  const [classTrainer, setClassTrainer] = useState<string>('');

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  // Materials for the active selected class
  const classMaterials = materials.filter((m) => m.class_id === selectedClassId);

  // Filter materials based on search & day
  const filteredMaterials = classMaterials.filter((m) => {
    const matchSearch =
      m.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.deskripsi.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDay = filterDay === null || m.hari_ke === filterDay;
    return matchSearch && matchDay;
  });

  const resetForm = () => {
    setEditingMaterialId(null);
    setJudul('');
    setDeskripsi('');
    setTipe('pdf');
    setUrlFile('');
    setHariKe(1);
    setUrutanSesi(1);
    setBatchIdTarget(null);
    setFileToUpload(null);
    setIsUploading(false);
    setIsFormOpen(false);
  };

  const handleOpenAddForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (mat: MaterialItem) => {
    setEditingMaterialId(mat.id);
    setJudul(mat.judul);
    setDeskripsi(mat.deskripsi);
    setTipe(mat.tipe);
    setUrlFile(mat.url_file);
    setHariKe(mat.hari_ke);
    setUrutanSesi(mat.urutan_sesi);
    setBatchIdTarget(mat.batch_id || null);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) return;

    setIsUploading(true);
    let finalUrl = urlFile;

    try {
      if (fileToUpload) {
        const formData = new FormData();
        formData.append('file', fileToUpload);
        const res = await api.post<{url: string}>('/api/upload', formData);
        finalUrl = res.url;
      }

      if (!finalUrl.trim() && !fileToUpload) return;

      if (editingMaterialId) {
        // Update existing material
        const updatedMat: MaterialItem = {
          id: editingMaterialId,
          class_id: selectedClassId,
          batch_id: batchIdTarget,
          judul: judul.trim(),
          deskripsi: deskripsi.trim(),
          tipe,
          url_file: finalUrl.trim(),
          hari_ke: Number(hariKe),
          urutan_sesi: Number(urutanSesi),
        };
        onUpdateMaterial(updatedMat);
      } else {
        // Add new material
        const newMat: MaterialItem = {
          id: `mat-${Date.now()}`,
          class_id: selectedClassId,
          batch_id: batchIdTarget,
          judul: judul.trim(),
          deskripsi: deskripsi.trim(),
          tipe,
          url_file: finalUrl.trim(),
          hari_ke: Number(hariKe),
          urutan_sesi: Number(urutanSesi),
        };
        onAddMaterial(newMat);
      }
      resetForm();
    } catch (e: any) {
      alert('Gagal mengupload file: ' + e.message);
    } finally {
      setIsUploading(false);
    }
  };

  const resetClassForm = () => {
    setEditingClassId(null);
    setClassNama('');
    setClassTagline('');
    setClassDeskripsi('');
    setClassTrainer('');
    setIsClassFormOpen(false);
  };

  const handleOpenAddClassForm = () => {
    resetClassForm();
    setIsClassFormOpen(true);
  };

  const handleOpenEditClassForm = () => {
    setEditingClassId(selectedClass.id);
    setClassNama(selectedClass.nama_kelas);
    setClassTagline(selectedClass.tagline);
    setClassDeskripsi(selectedClass.deskripsi_singkat);
    setClassTrainer(selectedClass.trainer_utama);
    setIsClassFormOpen(true);
  };

  const handleClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classNama.trim()) return;

    if (editingClassId) {
      if (onUpdateClass) {
        onUpdateClass({
          ...selectedClass,
          nama_kelas: classNama,
          tagline: classTagline,
          deskripsi_singkat: classDeskripsi,
          trainer_utama: classTrainer,
        });
      }
    } else {
      if (onAddClass) {
        const id = classNama.toLowerCase().replace(/\s+/g, '-');
        onAddClass({
          id,
          nama_kelas: classNama,
          tagline: classTagline,
          deskripsi_singkat: classDeskripsi,
          warna_tema: 'from-slate-800 to-slate-900', // Default fallback theme
          urutan: classes.length + 1,
          trainer_utama: classTrainer,
        });
        setSelectedClassId(id);
      }
    }
    resetClassForm();
  };

  const handleDeleteClassClick = () => {
    if (confirm(`Yakin ingin menghapus kelas ${selectedClass.nama_kelas}? Semua batch dan materi terkait tidak bisa diakses lagi.`)) {
      if (onDeleteClass) onDeleteClass(selectedClass.id);
      const remaining = classes.filter(c => c.id !== selectedClass.id);
      if (remaining.length > 0) setSelectedClassId(remaining[0].id);
    }
  };

  const getTipeIcon = (type: MaterialItem['tipe']) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-rose-400" />;
      case 'slide':
        return <Presentation className="w-4 h-4 text-amber-400" />;
      case 'video':
        return <Video className="w-4 h-4 text-sky-400" />;
      case 'link':
        return <Link2 className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Class Selector Tabs */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-400" />
            <span>Kelola Kelas & Materi Pembelajaran</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Pilih kelas SMS untuk menambah, mengubah, atau menghapus modul dan materi pelatihan.
          </p>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-sm font-bold text-slate-300">Daftar Program Kelas</div>
          <button
            onClick={handleOpenAddClassForm}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold rounded-lg text-xs transition-colors border border-amber-500/30 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Program Kelas Baru</span>
          </button>
        </div>

        {/* SMS Classes Cards / Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {classes.map((cls) => {
            const isSelected = cls.id === selectedClassId;
            const count = materials.filter((m) => m.class_id === cls.id).length;

            return (
              <button
                key={cls.id}
                onClick={() => {
                  setSelectedClassId(cls.id);
                  resetForm();
                }}
                className={`p-4 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                  isSelected
                    ? 'bg-slate-900 border-amber-500/80 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/50'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50'
                }`}
              >
                <div>
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                    SMS Class
                  </span>
                  <h3 className="text-sm font-black text-white">{cls.nama_kelas}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                    {cls.tagline}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-800">
                  <span className="text-slate-400">Total Modul:</span>
                  <span className="font-bold text-amber-300 font-mono">{count} Modul</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Class Header & Add Button */}
      {selectedClass ? (
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Pengelolaan Materi
              </span>
              <span className="text-[10px] bg-slate-950 text-slate-300 px-2 py-0.5 rounded border border-slate-800 font-mono">
                {selectedClass.id}
              </span>
            </div>
            <h3 className="text-2xl font-black text-white mt-0.5">
              {selectedClass?.nama_kelas}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-xs text-slate-400">
                Trainer Utama: <strong className="text-amber-300">{selectedClass?.trainer_utama}</strong>
              </p>
              <button 
                onClick={handleOpenEditClassForm}
                className="text-[10px] text-amber-400 hover:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded cursor-pointer transition-colors border border-amber-500/20"
              >
                Edit Info
              </button>
              <button 
                onClick={handleDeleteClassClick}
                className="text-[10px] text-red-400 hover:text-red-300 bg-red-500/10 px-2 py-0.5 rounded cursor-pointer transition-colors border border-red-500/20"
              >
                Hapus Kelas
              </button>
            </div>
          </div>

          <button
            onClick={handleOpenAddForm}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Materi Baru</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau deskripsi..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto no-scrollbar">
            <span className="text-xs font-bold text-slate-400 shrink-0">Hari:</span>
            <button
              onClick={() => setFilterDay(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                filterDay === null
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              Semua
            </button>
            {[1, 2, 3, 4].map((day) => (
              <button
                key={day}
                onClick={() => setFilterDay(day)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterDay === day
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                Hari {day}
              </button>
            ))}
          </div>
        </div>

        {/* Form Modal / Collapsible Section for Add/Edit Material */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="p-5 rounded-xl bg-slate-950 border border-amber-500/40 space-y-4 animate-fade-in shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                {editingMaterialId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {editingMaterialId ? 'Edit Materi Pembelajaran' : 'Tambah Materi Baru'} — {selectedClass.nama_kelas}
                </span>
              </h4>
              <button
                type="button"
                onClick={resetForm}
                className="p-1 hover:bg-slate-800 text-slate-400 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Judul Materi *</label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Misal: Sesi 1: Setup Kurikulum IT..."
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tipe File / Media *</label>
                <select
                  value={tipe}
                  onChange={(e) => setTipe(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="pdf">Document / E-Book (PDF)</option>
                  <option value="slide">Presentasi / Modul (Slide/PPT)</option>
                  <option value="video">Rekaman Sesi / Video (Video)</option>
                  <option value="link">Tautan Eksternal / Drive (Link)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Hari Ke- (1 s.d 4) *</label>
                <select
                  value={hariKe}
                  onChange={(e) => setHariKe(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  <option value={1}>Hari Ke-1</option>
                  <option value={2}>Hari Ke-2</option>
                  <option value={3}>Hari Ke-3</option>
                  <option value={4}>Hari Ke-4</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Urutan Sesi *</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={urutanSesi}
                  onChange={(e) => setUrutanSesi(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Target Batch</label>
                <select
                  value={batchIdTarget || ''}
                  onChange={(e) => setBatchIdTarget(e.target.value ? e.target.value : null)}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="">Semua Batch dalam Kelas Ini</option>
                  {batches
                    .filter((b) => b.class_id === selectedClassId)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nama_batch} ({b.tanggal_mulai} - {b.lokasi})
                      </option>
                    ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-slate-300 font-semibold mb-1">File Materi / Tautan Eksternal *</label>
                <div className="flex flex-col gap-3">
                  {tipe === 'link' || tipe === 'video' ? (
                    <input
                      type="text"
                      required={!fileToUpload}
                      value={urlFile}
                      onChange={(e) => setUrlFile(e.target.value)}
                      placeholder="https://example.com/video-or-link"
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400"
                    />
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          id="file-upload"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setFileToUpload(e.target.files[0]);
                              setUrlFile(''); // Reset url text if a file is uploaded
                            }
                          }}
                        />
                        <label
                          htmlFor="file-upload"
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-2"
                        >
                          <UploadCloud className="w-4 h-4" />
                          <span>Pilih File ({tipe === 'pdf' ? '.pdf' : '.pptx, .pdf'})</span>
                        </label>
                        {fileToUpload && (
                          <span className="text-xs text-amber-300 truncate max-w-[200px]">
                            {fileToUpload.name}
                          </span>
                        )}
                        {!fileToUpload && urlFile && (
                          <span className="text-xs text-emerald-400 truncate max-w-[200px]">
                            URL saat ini sudah tersimpan.
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 italic">
                        Atau, jika Anda sudah memiliki link eksternal yang ingin digunakan:
                      </div>
                      <input
                        type="text"
                        value={urlFile}
                        onChange={(e) => {
                          setUrlFile(e.target.value);
                          setFileToUpload(null);
                        }}
                        placeholder="Tempel tautan eksternal di sini jika tidak mengupload file..."
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Deskripsi Ringkas</label>
                <textarea
                  rows={2}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Tuliskan gambaran singkat pembahasan dalam modul ini..."
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={isUploading}
                className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all ${
                  isUploading
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                }`}
              >
                {isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>
                  {isUploading
                    ? 'Menyimpan...'
                    : editingMaterialId
                    ? 'Simpan Perubahan'
                    : 'Tambah Materi'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Materials Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Hari / Sesi</th>
                <th className="p-3.5">Judul Materi</th>
                <th className="p-3.5">Tipe</th>
                <th className="p-3.5">Target Batch</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
              {filteredMaterials.length > 0 ? (
                filteredMaterials.map((mat) => {
                  const targetBatch = batches.find((b) => b.id === mat.batch_id);

                  return (
                    <tr key={mat.id} className="hover:bg-slate-900/80 transition-colors">
                      <td className="p-3.5 whitespace-nowrap">
                        <span className="font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20 font-mono">
                          H{mat.hari_ke} &bull; Sesi {mat.urutan_sesi}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <div className="font-bold text-white max-w-md">{mat.judul}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">{mat.deskripsi}</div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded text-slate-300 border border-slate-800 font-medium capitalize">
                          {getTipeIcon(mat.tipe)}
                          <span>{mat.tipe}</span>
                        </span>
                      </td>

                      <td className="p-3.5 whitespace-nowrap text-slate-400">
                        {targetBatch ? (
                          <span className="text-amber-300 font-medium">{targetBatch.nama_batch}</span>
                        ) : (
                          <span className="text-slate-500 italic">Semua Batch</span>
                        )}
                      </td>

                      <td className="p-3.5 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => window.open(mat.url_file, '_blank')}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
                            title="Preview URL File"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenEditForm(mat)}
                            className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 rounded-lg transition-colors cursor-pointer border border-amber-500/20"
                            title="Edit Materi"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Hapus materi "${mat.judul}"?`)) {
                                onDeleteMaterial(mat.id);
                              }
                            }}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer border border-red-500/20"
                            title="Hapus Materi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500 text-xs">
                    Belum ada materi untuk kelas {selectedClass.nama_kelas}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      ) : (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 text-center">
          <BookOpen className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Belum ada program kelas. Silakan tambah kelas baru terlebih dahulu.</p>
        </div>
      )}

      {/* Class Form Modal */}
      {isClassFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                {editingClassId ? 'Edit Program Kelas' : 'Tambah Program Kelas Baru'}
              </h3>
              <button
                onClick={resetClassForm}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleClassSubmit} className="p-4 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nama Kelas <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={classNama}
                  onChange={(e) => setClassNama(e.target.value)}
                  placeholder="Misal: SMS Manajemen"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tagline / Info Singkat
                </label>
                <input
                  type="text"
                  value={classTagline}
                  onChange={(e) => setClassTagline(e.target.value)}
                  placeholder="Misal: Pelatihan Pengurus Yayasan..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Trainer Utama
                </label>
                <input
                  type="text"
                  value={classTrainer}
                  onChange={(e) => setClassTrainer(e.target.value)}
                  placeholder="Misal: Dedi Gunawan"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Deskripsi Panjang
                </label>
                <textarea
                  value={classDeskripsi}
                  onChange={(e) => setClassDeskripsi(e.target.value)}
                  rows={3}
                  placeholder="Tulis deskripsi kelas..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:border-amber-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-800 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={resetClassForm}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Kelas</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

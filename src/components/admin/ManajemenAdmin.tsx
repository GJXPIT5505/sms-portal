import React, { useState } from 'react';
import { AdminItem } from '../../types';
import { Shield, Plus, Trash2, User, Lock, KeyRound } from 'lucide-react';

interface ManajemenAdminProps {
  admins: AdminItem[];
  onAddAdmin: (newAdmin: AdminItem) => void;
  onDeleteAdmin: (id: string) => void;
}

export const ManajemenAdmin: React.FC<ManajemenAdminProps> = ({
  admins,
  onAddAdmin,
  onDeleteAdmin,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    
    // Check if username exists
    if (username.trim() === 'smsidn' || admins.some(a => a.username === username.trim())) {
      alert('Username sudah digunakan!');
      return;
    }

    onAddAdmin({
      id: `admin-${Date.now()}`,
      username: username.trim(),
      password,
    });
    
    setUsername('');
    setPassword('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-amber-400" />
            <span>Manajemen Akun Admin</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Kelola akses tambahan untuk tim panitia mengelola dashboard SMS IDN.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Form Tambah Admin */}
        <div className="md:col-span-1 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl h-fit">
          <h3 className="text-sm font-bold text-amber-400 mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Tambah Admin Baru
          </h3>
          
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:border-amber-500/50 focus:outline-none"
                  placeholder="Contoh: panitia_2"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:border-amber-500/50 focus:outline-none"
                  placeholder="******"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Tambah Akun
            </button>
          </form>
        </div>

        {/* Daftar Admin */}
        <div className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400" /> Daftar Akses Admin
          </h3>
          
          <div className="space-y-3">
            {/* Hardcoded Super Admin */}
            <div className="flex items-center justify-between p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  SA
                </div>
                <div>
                  <div className="font-bold text-white text-sm">smsidn</div>
                  <div className="text-[10px] text-amber-400 font-mono">Super Admin (Bawaan Sistem)</div>
                </div>
              </div>
            </div>

            {admins.length === 0 ? (
              <div className="text-center p-6 border border-slate-800 border-dashed rounded-xl text-slate-500 text-xs">
                Belum ada akun admin tambahan.
              </div>
            ) : (
              admins.map(admin => (
                <div key={admin.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-950 hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-bold">
                      {admin.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">{admin.username}</div>
                      <div className="text-[10px] text-slate-500 font-mono">Admin Tambahan</div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      if (confirm('Yakin ingin menghapus akun admin ini?')) {
                        onDeleteAdmin(admin.id);
                      }
                    }}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                    title="Hapus Admin"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

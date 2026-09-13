import React, { useState, useEffect } from 'react';
import { ParticipantItem, ClassItem, BatchItem, MaterialItem, FeedbackItem, AdminItem } from './types';
import { api } from './api';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { UnlockModal } from './components/UnlockModal';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';

export default function App() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [participants, setParticipants] = useState<ParticipantItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [admins, setAdmins] = useState<AdminItem[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);

  // Participant Auth State
  const [currentParticipant, setCurrentParticipant] = useState<ParticipantItem | null>(() => {
    const saved = localStorage.getItem('sms_portal_participant');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Admin Auth & Navigation View State
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('sms_portal_is_admin_mode');
    return saved === 'true';
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('sms_portal_admin_logged_in');
    return saved === 'true';
  });

  const [unlockedClasses, setUnlockedClasses] = useState<string[]>(() => {
    if (currentParticipant) {
      return currentParticipant.token_unlock_kelas_lain || [];
    }
    return [];
  });

  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState<boolean>(false);
  const [targetClassIdForUnlock, setTargetClassIdForUnlock] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const c = await api.get<ClassItem[]>('/api/classes');
        setClasses(c);
      } catch (e) {
        console.error("Failed to load data", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    async function loadSensitiveData() {
      if (!isAdminLoggedIn && !currentParticipant) return;
      try {
        const fetches: Promise<any>[] = [
          api.get<BatchItem[]>('/api/batches'),
          api.get<MaterialItem[]>('/api/materials'),
        ];
        if (isAdminLoggedIn) {
          fetches.push(
            api.get<ParticipantItem[]>('/api/participants'),
            api.get<FeedbackItem[]>('/api/feedbacks'),
            api.get<AdminItem[]>('/api/admins'),
          );
        }
        const results = await Promise.all(fetches);
        setBatches(results[0]);
        setMaterials(results[1]);
        if (isAdminLoggedIn) {
          const parsedParticipants = (results[2] as ParticipantItem[]).map(x => ({
            ...x,
            token_unlock_kelas_lain: typeof x.token_unlock_kelas_lain === 'string' ? JSON.parse(x.token_unlock_kelas_lain) : (x.token_unlock_kelas_lain || [])
          }));
          setParticipants(parsedParticipants);
          setFeedbacks(results[3]);
          setAdmins(results[4]);
        }
      } catch (e) {
        console.error("Failed to load sensitive data", e);
      }
    }
    loadSensitiveData();
  }, [isAdminLoggedIn, currentParticipant?.id]);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('sms_portal_is_admin_mode', String(isAdminMode));
  }, [isAdminMode]);

  useEffect(() => {
    localStorage.setItem('sms_portal_admin_logged_in', String(isAdminLoggedIn));
  }, [isAdminLoggedIn]);

  useEffect(() => {
    if (currentParticipant) {
      localStorage.setItem('sms_portal_participant', JSON.stringify(currentParticipant));
      setUnlockedClasses(currentParticipant.token_unlock_kelas_lain || []);
    } else {
      localStorage.removeItem('sms_portal_participant');
      setUnlockedClasses([]);
    }
  }, [currentParticipant]);

  // Handlers for Participant Actions
  const handleLoginSuccess = (participant: ParticipantItem) => {
    // Store participant token for authenticated API calls
    if (participant.token_pribadi) {
      localStorage.setItem('sms_participant_token', participant.token_pribadi);
    }
    setCurrentParticipant(participant);
    setUnlockedClasses(participant.token_unlock_kelas_lain || []);
  };

  const handleLogoutParticipant = () => {
    setCurrentParticipant(null);
    setUnlockedClasses([]);
    setIsUnlockModalOpen(false);
    setTargetClassIdForUnlock(null);
    localStorage.removeItem('sms_participant_token');
    // Clear loaded data so it's not visible after logout
    setBatches([]);
    setMaterials([]);
  };

  const handleOpenUnlockModal = (classId?: string) => {
    if (classId) {
      setTargetClassIdForUnlock(classId);
    } else {
      setTargetClassIdForUnlock(null);
    }
    setIsUnlockModalOpen(true);
  };

  const handleUnlockClass = async (classId: string) => {
    if (!unlockedClasses.includes(classId) && currentParticipant) {
      const updated = [...unlockedClasses, classId];
      
      const updatedPart = {
        ...currentParticipant,
        token_unlock_kelas_lain: updated,
      };

      try {
        await api.put(`/api/participants/${currentParticipant.id}`, updatedPart);
        setUnlockedClasses(updated);
        setCurrentParticipant(updatedPart);
      } catch (e) {
        console.error('Failed to update participant', e);
      }
    }
  };

  // Handlers for Admin Class Operations
  const handleAddClass = async (newClass: ClassItem) => {
    try {
      await api.post('/api/classes', newClass);
      setClasses((prev) => [newClass, ...prev]);
    } catch (e) { console.error(e); }
  };

  const handleUpdateClass = async (updatedClass: ClassItem) => {
    try {
      await api.put(`/api/classes/${updatedClass.id}`, updatedClass);
      setClasses((prev) => prev.map((c) => (c.id === updatedClass.id ? updatedClass : c)));
    } catch (e) { console.error(e); }
  };

  const handleDeleteClass = async (classId: string) => {
    try {
      await api.delete(`/api/classes/${classId}`);
      setClasses((prev) => prev.filter((c) => c.id !== classId));
    } catch (e) { console.error(e); }
  };

  // Handlers for Admin Material Operations
  const handleAddMaterial = async (newMat: MaterialItem) => {
    try {
      await api.post('/api/materials', newMat);
      setMaterials((prev) => [newMat, ...prev]);
    } catch (e) { console.error(e); }
  };

  const handleUpdateMaterial = async (updatedMat: MaterialItem) => {
    try {
      await api.put(`/api/materials/${updatedMat.id}`, updatedMat);
      setMaterials((prev) => prev.map((m) => (m.id === updatedMat.id ? updatedMat : m)));
    } catch (e) { console.error(e); }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    try {
      await api.delete(`/api/materials/${materialId}`);
      setMaterials((prev) => prev.filter((m) => m.id !== materialId));
    } catch (e) { console.error(e); }
  };

  // Handlers for Admin Batch Operations
  const handleAddBatch = async (newBatch: BatchItem) => {
    try {
      await api.post('/api/batches', newBatch);
      setBatches((prev) => [newBatch, ...prev]);
    } catch (e) { console.error(e); }
  };

  const handleUpdateBatch = async (updatedBatch: BatchItem) => {
    try {
      await api.put(`/api/batches/${updatedBatch.id}`, updatedBatch);
      setBatches((prev) => prev.map((b) => (b.id === updatedBatch.id ? updatedBatch : b)));
    } catch (e) { console.error(e); }
  };

  const handleDeleteBatch = async (batchId: string) => {
    try {
      await api.delete(`/api/batches/${batchId}`);
      setBatches((prev) => prev.filter((b) => b.id !== batchId));
    } catch (e) { console.error(e); }
  };

  // Handlers for Admin Participant Operations
  const handleAddParticipant = async (newP: ParticipantItem) => {
    try {
      // make sure token is stringified if array
      const pData = { ...newP, token_unlock_kelas_lain: JSON.stringify(newP.token_unlock_kelas_lain || []) };
      await api.post('/api/participants', pData);
      setParticipants((prev) => [newP, ...prev]);
    } catch (e) { 
      console.error(e); 
      throw e;
    }
  };

  const handleUpdateParticipant = async (updatedP: ParticipantItem) => {
    try {
      const pData = { ...updatedP, token_unlock_kelas_lain: JSON.stringify(updatedP.token_unlock_kelas_lain || []) };
      await api.put(`/api/participants/${updatedP.id}`, pData);
      setParticipants((prev) => prev.map((p) => p.id === updatedP.id ? updatedP : p));
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const handleDeleteParticipant = async (participantId: string) => {
    try {
      await api.delete(`/api/participants/${participantId}`);
      setParticipants((prev) => prev.filter((p) => p.id !== participantId));
    } catch (e) { console.error(e); }
  };

  const handleUpdateParticipantCertificate = async (
    participantId: string,
    status: 'sudah' | 'belum',
    noCert?: string,
    urlCert?: string
  ) => {
    const p = participants.find(x => x.id === participantId);
    if (!p) return;

    const updatedP = {
      ...p,
      status_sertifikat: status,
      nomor_sertifikat: status === 'sudah' ? noCert || p.nomor_sertifikat || `CERT/SMS/2026/${Math.floor(1000 + Math.random() * 9000)}` : null,
      url_sertifikat: status === 'sudah' ? urlCert || p.url_sertifikat || 'https://example.com/sertifikat.pdf' : null,
    };

    try {
      const pData = { ...updatedP, token_unlock_kelas_lain: JSON.stringify(updatedP.token_unlock_kelas_lain || []) };
      await api.put(`/api/participants/${participantId}`, pData);
      setParticipants((prev) =>
        prev.map((x) => x.id === participantId ? updatedP : x)
      );
    } catch (e) { console.error(e); }
  };

  const handleAddFeedback = async (newFb: FeedbackItem) => {
    try {
      await api.post('/api/feedbacks', newFb);
      setFeedbacks((prev) => [newFb, ...prev]);
    } catch (e) { console.error(e); }
  };

  const handleDeleteFeedback = async (feedbackId: string) => {
    try {
      await api.delete(`/api/feedbacks/${feedbackId}`);
      setFeedbacks((prev) => prev.filter((f) => f.id !== feedbackId));
    } catch (e) { console.error(e); }
  };

  const handleAddAdmin = async (newAdmin: AdminItem) => {
    try {
      await api.post('/api/admins', newAdmin);
      setAdmins((prev) => [newAdmin, ...prev]);
    } catch (e) { console.error(e); }
  };

  const handleDeleteAdmin = async (adminId: string) => {
    try {
      await api.delete(`/api/admins/${adminId}`);
      setAdmins((prev) => prev.filter((a) => a.id !== adminId));
    } catch (e) { console.error(e); }
  };

  // Handlers for Admin Login / Toggle
  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    setIsAdminMode(true);
  };

  const handleLogoutAdmin = () => {
    setIsAdminLoggedIn(false);
    setIsAdminMode(false);
    localStorage.removeItem('sms_admin_token');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#12100E] font-sans text-slate-100 flex items-center justify-center">
        <div className="text-[#C87A4B] text-xl animate-pulse">Loading SMS Portal Data...</div>
      </div>
    );
  }

  const enrolledBatch = currentParticipant
    ? batches.find((b) => b.id === currentParticipant.batch_id)
    : null;
  const enrolledClass = enrolledBatch
    ? classes.find((c) => c.id === enrolledBatch.class_id)
    : null;

  return (
    <div className="min-h-screen bg-[#12100E] font-sans text-slate-100 selection:bg-[#C87A4B] selection:text-white print:bg-white print:text-black">
      
      {/* Show Top Header only when a participant is logged in */}
      {currentParticipant && !isAdminMode && (
        <Header
          participant={currentParticipant}
          enrolledClass={enrolledClass || null}
          isAdminMode={isAdminMode}
          onLogout={handleLogoutParticipant}
          onOpenUnlockModal={() => handleOpenUnlockModal()}
          onOpenAdminMode={() => setIsAdminMode(true)}
        />
      )}

      {/* Main App Navigation View Routing */}
      {isAdminMode ? (
        isAdminLoggedIn ? (
          /* ADMIN DASHBOARD (AFTER LOGIN) */
          <AdminDashboard
            classes={classes}
            materials={materials}
            batches={batches}
            participants={participants}
            feedbacks={feedbacks}
            onAddClass={handleAddClass}
            onUpdateClass={handleUpdateClass}
            onDeleteClass={handleDeleteClass}
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onAddBatch={handleAddBatch}
            onUpdateBatch={handleUpdateBatch}
            onDeleteBatch={handleDeleteBatch}
            onAddParticipant={handleAddParticipant}
            onUpdateParticipant={handleUpdateParticipant}
            onDeleteParticipant={handleDeleteParticipant}
            onUpdateParticipantCertificate={handleUpdateParticipantCertificate}
            onDeleteFeedback={handleDeleteFeedback}
            admins={admins}
            onAddAdmin={handleAddAdmin}
            onDeleteAdmin={handleDeleteAdmin}
            onLogoutAdmin={handleLogoutAdmin}
            onSwitchToParticipant={() => setIsAdminMode(false)}
          />
        ) : (
          /* ADMIN LOGIN PAGE */
          <AdminLogin
            admins={admins}
            onLoginSuccess={handleAdminLoginSuccess}
            onBackToParticipant={() => setIsAdminMode(false)}
          />
        )
      ) : currentParticipant ? (
        /* PARTICIPANT DASHBOARD */
        <Dashboard
          participant={currentParticipant}
          unlockedClasses={unlockedClasses}
          onOpenUnlockModal={(classId) => handleOpenUnlockModal(classId)}
          classes={classes}
          batches={batches}
          materials={materials}
          feedbacks={feedbacks}
          onAddFeedback={handleAddFeedback}
        />
      ) : (
        /* PARTICIPANT LOGIN PAGE */
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onOpenAdminMode={() => setIsAdminMode(true)}
          classes={classes}
          batches={batches}
        />
      )}

      {/* Unlock Class Modal for Participants */}
      <UnlockModal
        isOpen={isUnlockModalOpen}
        onClose={() => setIsUnlockModalOpen(false)}
        targetClassId={targetClassIdForUnlock}
        unlockedClasses={unlockedClasses}
        onUnlockClass={handleUnlockClass}
      />
    </div>
  );
}

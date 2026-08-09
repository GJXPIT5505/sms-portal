import React, { useState, useEffect } from 'react';
import { ParticipantItem, ClassItem, BatchItem, MaterialItem, FeedbackItem } from './types';
import { mockParticipants, mockClasses, mockBatches, mockMaterials, mockFeedbacks } from './data/mockData';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { UnlockModal } from './components/UnlockModal';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';

export default function App() {
  // App Data Collections State (Loaded with mock initial data & synced to LocalStorage)
  const [classes] = useState<ClassItem[]>(mockClasses);

  const [batches, setBatches] = useState<BatchItem[]>(() => {
    const saved = localStorage.getItem('sms_portal_batches');
    return saved ? JSON.parse(saved) : mockBatches;
  });

  const [materials, setMaterials] = useState<MaterialItem[]>(() => {
    const saved = localStorage.getItem('sms_portal_materials');
    return saved ? JSON.parse(saved) : mockMaterials;
  });

  const [participants, setParticipants] = useState<ParticipantItem[]>(() => {
    const saved = localStorage.getItem('sms_portal_participants');
    return saved ? JSON.parse(saved) : mockParticipants;
  });

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(() => {
    const saved = localStorage.getItem('sms_portal_feedbacks');
    return saved ? JSON.parse(saved) : mockFeedbacks;
  });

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

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('sms_portal_batches', JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem('sms_portal_materials', JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem('sms_portal_participants', JSON.stringify(participants));
  }, [participants]);

  useEffect(() => {
    localStorage.setItem('sms_portal_feedbacks', JSON.stringify(feedbacks));
  }, [feedbacks]);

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
    setCurrentParticipant(participant);
    setUnlockedClasses(participant.token_unlock_kelas_lain || []);
  };

  const handleLogoutParticipant = () => {
    setCurrentParticipant(null);
    setUnlockedClasses([]);
    setIsUnlockModalOpen(false);
    setTargetClassIdForUnlock(null);
  };

  const handleOpenUnlockModal = (classId?: string) => {
    if (classId) {
      setTargetClassIdForUnlock(classId);
    } else {
      setTargetClassIdForUnlock(null);
    }
    setIsUnlockModalOpen(true);
  };

  const handleUnlockClass = (classId: string) => {
    if (!unlockedClasses.includes(classId)) {
      const updated = [...unlockedClasses, classId];
      setUnlockedClasses(updated);

      if (currentParticipant) {
        const updatedPart = {
          ...currentParticipant,
          token_unlock_kelas_lain: updated,
        };
        setCurrentParticipant(updatedPart);
      }
    }
  };

  // Handlers for Admin Material Operations
  const handleAddMaterial = (newMat: MaterialItem) => {
    setMaterials((prev) => [newMat, ...prev]);
  };

  const handleUpdateMaterial = (updatedMat: MaterialItem) => {
    setMaterials((prev) => prev.map((m) => (m.id === updatedMat.id ? updatedMat : m)));
  };

  const handleDeleteMaterial = (materialId: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== materialId));
  };

  // Handlers for Admin Batch Operations
  const handleAddBatch = (newBatch: BatchItem) => {
    setBatches((prev) => [newBatch, ...prev]);
  };

  // Handlers for Admin Participant Operations
  const handleAddParticipant = (newP: ParticipantItem) => {
    setParticipants((prev) => [newP, ...prev]);
  };

  const handleDeleteParticipant = (participantId: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== participantId));
  };

  const handleUpdateParticipantCertificate = (
    participantId: string,
    status: 'sudah' | 'belum',
    noCert?: string
  ) => {
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id === participantId) {
          return {
            ...p,
            status_sertifikat: status,
            nomor_sertifikat: status === 'sudah' ? noCert || p.nomor_sertifikat || `CERT/SMS/2026/${Math.floor(1000 + Math.random() * 9000)}` : null,
            url_sertifikat: status === 'sudah' ? 'https://example.com/sertifikat.pdf' : null,
          };
        }
        return p;
      })
    );
  };

  // Handlers for Admin Login / Toggle
  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    setIsAdminMode(true);
  };

  const handleLogoutAdmin = () => {
    setIsAdminLoggedIn(false);
    setIsAdminMode(false);
  };

  const enrolledBatch = currentParticipant
    ? batches.find((b) => b.id === currentParticipant.batch_id)
    : null;
  const enrolledClass = enrolledBatch
    ? classes.find((c) => c.id === enrolledBatch.class_id)
    : null;

  return (
    <div className="min-h-screen bg-[#12100E] font-sans text-slate-100 selection:bg-[#C87A4B] selection:text-white">
      
      {/* Show Top Header only when in Participant mode OR when in Admin login mode */}
      {(!isAdminMode || !isAdminLoggedIn) && (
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
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onAddBatch={handleAddBatch}
            onAddParticipant={handleAddParticipant}
            onDeleteParticipant={handleDeleteParticipant}
            onUpdateParticipantCertificate={handleUpdateParticipantCertificate}
            onLogoutAdmin={handleLogoutAdmin}
            onSwitchToParticipant={() => setIsAdminMode(false)}
          />
        ) : (
          /* ADMIN LOGIN PAGE */
          <AdminLogin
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
        />
      ) : (
        /* PARTICIPANT LOGIN PAGE */
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onOpenAdminMode={() => setIsAdminMode(true)}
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

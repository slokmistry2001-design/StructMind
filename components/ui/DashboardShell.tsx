'use client';

import { useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import TopBar from './TopBar';
import Toast from './Toast';
import BrainDumpModal from '@/components/brain-dump/BrainDumpModal';

interface DashboardShellProps {
  user: User;
  children: React.ReactNode;
}

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleSaveSuccess = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
      <TopBar user={user} onOpenBrainDump={() => setModalOpen(true)} />
      <main
        style={{ flex: 1, padding: 'var(--padding-mobile)', overflowY: 'auto' }}
        className="md-padding mobile-main"
      >
        {children}
      </main>
      <BrainDumpModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaveSuccess={handleSaveSuccess}
      />
      {toastMsg && (
        <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
      )}
    </div>
  );
}

'use client';

import { useState, useCallback, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import TopBar from './TopBar';
import Toast from './Toast';
import WeeklyStrip from './WeeklyStrip';
import BrainDumpModal from '@/components/brain-dump/BrainDumpModal';

interface DashboardShellProps {
  user: User;
  children: React.ReactNode;
  streak?: number;
  todayCount?: number;
}

export default function DashboardShell({ user, children, streak = 0, todayCount = 0 }: DashboardShellProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleSaveSuccess = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  // Allow any child (e.g. BrainDumpBanner) to open the modal via custom event
  useEffect(() => {
    const handler = () => setModalOpen(true);
    window.addEventListener('brain-dump-open', handler);
    return () => window.removeEventListener('brain-dump-open', handler);
  }, []);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
      <TopBar user={user} onOpenBrainDump={() => setModalOpen(true)} streak={streak} todayCount={todayCount} />
      <main
        style={{ flex: 1, padding: 'var(--padding-mobile)', overflowY: 'auto' }}
        className="md-padding mobile-main"
      >
        <div className="weekly-strip-wrapper">
          <WeeklyStrip />
        </div>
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

'use client';

import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import TopBar from './TopBar';
import BrainDumpModal from '@/components/brain-dump/BrainDumpModal';

interface DashboardShellProps {
  user: User;
  children: React.ReactNode;
}

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
      <TopBar user={user} onOpenBrainDump={() => setModalOpen(true)} />
      <main
        style={{ flex: 1, padding: 'var(--padding-mobile)', overflowY: 'auto' }}
        className="md-padding mobile-main"
      >
        {children}
      </main>
      <BrainDumpModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

'use client';

import { useEffect } from 'react';

interface BrainDumpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BrainDumpModal({ isOpen, onClose }: BrainDumpModalProps) {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Prevent body scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="bd-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Brain Dump"
    >
      <div className="bd-panel">
        <h2 className="bd-title">Brain Dump</h2>
        <p className="bd-subtitle">Content goes here — Step 3</p>
      </div>

      <style>{`
        .bd-backdrop {
          position: fixed;
          inset: 0;
          z-index: 200;
          background: rgba(0, 0, 0, 0.72);
          backdrop-filter: blur(3px);
          display: flex;
          align-items: flex-end;
          justify-content: center;
          animation: bd-fade-in 0.18s ease-out both;
        }

        @media (min-width: 640px) {
          .bd-backdrop {
            align-items: center;
          }
        }

        /* Mobile: full-width sheet from bottom */
        .bd-panel {
          width: 100%;
          max-height: 92dvh;
          max-height: 92vh;
          overflow-y: auto;
          border-radius: 16px 16px 0 0;
          padding: 24px 20px 32px;

          /* Linen texture + surface background — mirrors .card */
          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px,
              rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.025) 3px,
              rgba(200,184,154,0.025) 4px
            ),
            linear-gradient(160deg, rgba(255,255,255,0.03) 0%, transparent 60%),
            var(--surface);
          border: 1px solid var(--border-emphasis);
          border-bottom: none;
          box-shadow: var(--shadow-elevated);

          animation: bd-slide-up 0.22s var(--spring) both;
        }

        /* Desktop: centered modal */
        @media (min-width: 640px) {
          .bd-panel {
            width: 100%;
            max-width: 520px;
            max-height: 88dvh;
            max-height: 88vh;
            border-radius: 16px;
            border-bottom: 1px solid var(--border-emphasis);
            padding: 32px 32px 36px;
            animation: bd-scale-in 0.2s var(--spring) both;
          }
        }

        .bd-title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.875rem;
          font-weight: 500;
          color: var(--text-primary);
          margin-bottom: 4px;
          line-height: 1.15;
        }

        .bd-subtitle {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        @keyframes bd-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        @keyframes bd-slide-up {
          from { transform: translateY(24px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }

        @keyframes bd-scale-in {
          from { transform: scale(0.96) translateY(8px); opacity: 0; }
          to   { transform: scale(1)    translateY(0);   opacity: 1; }
        }
      `}</style>
    </div>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import BrainDumpSkeleton from './BrainDumpSkeleton';

interface BrainDumpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BrainDumpModal({ isOpen, onClose }: BrainDumpModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  function handleSubmit() {
    if (!text.trim() || isProcessing) return;
    setIsProcessing(true);
    console.log('[BrainDump] input:', text.trim());
    setTimeout(() => {
      setIsProcessing(false);
      setText('');
      onClose();
    }, 1500);
  }

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setText('');
      setIsProcessing(false);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Focus textarea when modal opens
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => textareaRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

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
        {/* Header */}
        <div className="bd-header">
          <h2 className="bd-title">Brain Dump</h2>
          <p className="bd-subtitle">What happened today? Drop everything — AI sorts it out.</p>
        </div>

        {/* Textarea or skeleton */}
        {isProcessing ? (
          <div className="bd-skeleton-wrap">
            <p className="bd-processing-label">Parsing your dump...</p>
            <BrainDumpSkeleton />
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            className="bd-textarea"
            placeholder="What happened today? Gym, food, expenses, books, anything..."
            rows={8}
            aria-label="Brain dump input"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}

        {/* Actions */}
        <div className="bd-actions">
          <button
            className="btn-ghost bd-cancel"
            onClick={onClose}
            type="button"
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            className="btn-primary bd-submit"
            type="button"
            onClick={handleSubmit}
            disabled={!text.trim() || isProcessing}
          >
            Dump It
          </button>
        </div>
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

        .bd-header {
          margin-bottom: 20px;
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
          margin-top: 4px;
        }

        .bd-textarea {
          width: 100%;
          min-height: 180px;
          resize: vertical;
          font-family: 'DM Sans', sans-serif;
          font-size: 16px; /* 16px minimum — prevents iOS auto-zoom */
          line-height: 1.6;
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 14px;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;

          /* Linen texture on textarea */
          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px,
              rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.018) 3px,
              rgba(200,184,154,0.018) 4px
            ),
            var(--surface-elevated);
        }

        .bd-textarea::placeholder {
          color: var(--text-tertiary);
          font-style: italic;
        }

        .bd-textarea:focus {
          border-color: var(--accent-teal);
          box-shadow: 0 0 0 2px rgba(61,158,140,0.18);
        }

        .bd-skeleton-wrap {
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 14px;
          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px,
              rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.018) 3px,
              rgba(200,184,154,0.018) 4px
            ),
            var(--surface-elevated);
          min-height: 180px;
        }

        .bd-processing-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.6875rem;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          color: var(--text-tertiary);
          margin-bottom: 16px;
        }

        .bd-actions {
          display: flex;
          gap: 10px;
          margin-top: 16px;
          justify-content: flex-end;
        }

        .bd-cancel {
          min-width: 88px;
        }

        .bd-submit {
          min-width: 110px;
          flex: 1;
        }

        @media (min-width: 640px) {
          .bd-textarea {
            min-height: 200px;
          }
          .bd-submit {
            flex: unset;
            min-width: 130px;
          }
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

'use client';

import { useEffect } from 'react';

interface ToastProps {
  message: string;
  onDismiss: () => void;
}

export default function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3500);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-dot" />
      <span className="toast-msg">{message}</span>
      <button className="toast-close" onClick={onDismiss} aria-label="Dismiss">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <line x1="2" y1="2" x2="8" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="8" y1="2" x2="2" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </button>
      <style>{`
        .toast {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 300;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px 10px 12px;
          background: var(--surface-elevated);
          border: 1px solid var(--border-emphasis);
          border-radius: 10px;
          box-shadow: var(--shadow-elevated);
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8125rem;
          color: var(--text-primary);
          white-space: nowrap;
          animation: toast-in 0.22s var(--spring) both;
        }
        @keyframes toast-in {
          from { opacity: 0; transform: translateX(-50%) translateY(10px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        .toast-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--accent-teal);
          flex-shrink: 0;
        }
        .toast-msg {
          font-weight: 500;
        }
        .toast-close {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-tertiary);
          display: flex;
          align-items: center;
          padding: 2px;
          margin-left: 4px;
          transition: color 0.1s ease;
        }
        .toast-close:hover { color: var(--text-secondary); }
      `}</style>
    </div>
  );
}

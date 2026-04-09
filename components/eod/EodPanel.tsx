'use client'

import { useEffect, useRef, useState } from 'react'
import EodDayRow from './EodDayRow'
import type { UnsignedDay } from '@/lib/supabase/eod'

interface EodPanelProps {
  isOpen: boolean
  onClose: () => void
  onOpenDayReview: (date: string) => void
}

// ── Skeleton row ──────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <div style={{
      background:
        'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),' +
        'var(--surface)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '8px',
      padding: '12px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="eod-shimmer" style={{ height: '14px', width: '110px', borderRadius: '4px' }} />
        <div className="eod-shimmer" style={{ height: '18px', width: '62px', borderRadius: '4px' }} />
      </div>
      <div className="eod-shimmer" style={{ height: '10px', width: '80px', borderRadius: '3px' }} />
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      padding: '40px 20px',
    }}>
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="16" stroke="var(--accent-grass)" strokeWidth="1.5" opacity="0.5" />
        <polyline points="11,18 16,23 25,13" stroke="var(--accent-grass)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      </svg>
      <span style={{
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '14px',
        color: 'var(--text-secondary)',
        textAlign: 'center',
      }}>
        All caught up — nothing to review
      </span>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function EodPanel({ isOpen, onClose, onOpenDayReview }: EodPanelProps) {
  const [days, setDays] = useState<UnsignedDay[]>([])
  const [loading, setLoading] = useState(false)
  const [signing, setSigning] = useState(false)
  const [confirmSignAll, setConfirmSignAll] = useState(false)
  const hasFetched = useRef(false)

  useEffect(() => {
    if (!isOpen) return
    fetchUnsigned()
  }, [isOpen])

  async function fetchUnsigned() {
    setLoading(true)
    hasFetched.current = true
    try {
      const res = await fetch('/api/eod/unsigned')
      if (res.ok) setDays(await res.json())
    } finally {
      setLoading(false)
    }
  }

  async function handleSignAll() {
    if (!confirmSignAll) {
      setConfirmSignAll(true)
      return
    }
    setSigning(true)
    setConfirmSignAll(false)
    try {
      await Promise.all(
        days.map(d =>
          fetch('/api/eod', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: d.date, is_signed: true }),
          })
        )
      )
      await fetchUnsigned()
    } finally {
      setSigning(false)
    }
  }

  function handleDismissConfirm() {
    setConfirmSignAll(false)
  }

  const unsignedCount = days.length

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.45)',
          zIndex: 349,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: 'fixed',
          right: 0,
          top: 0,
          height: '100vh',
          width: '380px',
          zIndex: 350,
          display: 'flex',
          flexDirection: 'column',
          background:
            'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),' +
            'linear-gradient(160deg,rgba(255,255,255,0.015) 0%,transparent 60%),' +
            'var(--surface-elevated)',
          boxShadow: '-4px 0 32px rgba(0,0,0,0.6)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{
                fontFamily: 'Cormorant Garamond, Georgia, serif',
                fontSize: '22px',
                fontWeight: 500,
                color: 'var(--text-primary)',
                lineHeight: 1.1,
                margin: 0,
              }}>
                EOD Review
              </h2>
              {!loading && (
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '10px',
                  color: unsignedCount > 0 ? 'var(--accent-coral)' : 'var(--accent-grass)',
                  letterSpacing: '0.04em',
                  display: 'block',
                  marginTop: '4px',
                }}>
                  {unsignedCount > 0
                    ? `${unsignedCount} ${unsignedCount === 1 ? 'day needs' : 'days need'} sign-off`
                    : 'All days signed off'}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-tertiary)',
                fontSize: '18px',
                lineHeight: 1,
                flexShrink: 0,
                transition: 'color 0.15s ease',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-tertiary)')}
              aria-label="Close panel"
            >
              ×
            </button>
          </div>
        </div>

        {/* Scrollable list */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          scrollbarWidth: 'none',
        }}>
          {loading ? (
            [0, 1, 2].map(i => <SkeletonRow key={i} />)
          ) : unsignedCount === 0 ? (
            <EmptyState />
          ) : (
            days.map(d => (
              <EodDayRow
                key={d.date}
                date={d.date}
                entryCount={d.entryCount}
                flowCount={d.flowCount}
                hasMissingData={d.hasMissingData}
                isSigned={false}
                onClick={() => onOpenDayReview(d.date)}
              />
            ))
          )}
        </div>

        {/* Mass actions bar — only when there are unsigned days */}
        {!loading && unsignedCount > 0 && (
          <div style={{
            borderTop: '1px solid var(--border-subtle)',
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flexShrink: 0,
          }}>
            {confirmSignAll && (
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                color: 'var(--text-secondary)',
                letterSpacing: '0.03em',
                textAlign: 'center',
              }}>
                Sign off {unsignedCount} {unsignedCount === 1 ? 'day' : 'days'}? Click again to confirm.
              </span>
            )}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={handleSignAll}
                disabled={signing}
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  background: confirmSignAll ? 'rgba(196,97,74,0.85)' : 'var(--accent-coral)',
                  color: 'var(--text-primary)',
                  border: 'none',
                  borderRadius: '6px',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '11px',
                  letterSpacing: '0.06em',
                  cursor: signing ? 'not-allowed' : 'pointer',
                  opacity: signing ? 0.6 : 1,
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
                onMouseEnter={e => { if (!signing) { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = '0 0 12px rgba(196,97,74,0.4)' } }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none' }}
                onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.97)' }}
                onMouseUp={e => { e.currentTarget.style.transform = 'scale(1.03)' }}
              >
                {signing ? 'SIGNING...' : confirmSignAll ? 'CONFIRM SIGN ALL' : 'SIGN ALL'}
              </button>
              <button
                onClick={confirmSignAll ? handleDismissConfirm : onClose}
                disabled={signing}
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  background: 'transparent',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-emphasis)',
                  borderRadius: '6px',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '11px',
                  letterSpacing: '0.06em',
                  cursor: signing ? 'not-allowed' : 'pointer',
                  opacity: signing ? 0.6 : 1,
                  transition: 'transform 0.15s ease',
                }}
                onMouseEnter={e => { if (!signing) e.currentTarget.style.transform = 'scale(1.02)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
              >
                {confirmSignAll ? 'CANCEL' : 'DISMISS ALL'}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .eod-shimmer {
          background: linear-gradient(90deg, var(--border-subtle) 25%, var(--surface-elevated) 50%, var(--border-subtle) 75%);
          background-size: 200% 100%;
          animation: eod-shimmer 1.4s infinite;
        }
        @keyframes eod-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .eod-panel-scroll::-webkit-scrollbar { display: none; }
      `}</style>
    </>
  )
}

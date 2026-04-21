'use client'

import { useState, useEffect } from 'react'
import EodPanel from './EodPanel'
import EodDayReview from './EodDayReview'

export default function EodPanelController() {
  const [isOpen, setIsOpen] = useState(false)
  const [reviewDate, setReviewDate] = useState<string | null>(null)

  useEffect(() => {
    const handler = () => setIsOpen(true)
    window.addEventListener('open-eod-panel', handler)
    return () => window.removeEventListener('open-eod-panel', handler)
  }, [])

  function openReview(date: string) {
    setReviewDate(date)
  }

  function closeReview() {
    setReviewDate(null)
  }

  function navigateReview(date: string) {
    setReviewDate(date)
  }

  return (
    <>
      {/* TODO: Phase D — move to TopBar */}
      <button
        className="eod-trigger-btn"
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 340,
          background: 'var(--accent-coral)',
          color: 'var(--text-primary)',
          border: 'none',
          borderRadius: '8px',
          padding: '10px 16px',
          fontFamily: 'DM Mono, monospace',
          fontSize: '12px',
          cursor: 'pointer',
          letterSpacing: '0.05em',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = '0 0 14px rgba(196,97,74,0.45)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none' }}
        onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.97)' }}
        onMouseUp={e => { e.currentTarget.style.transform = 'scale(1.03)' }}
      >
        EOD REVIEW
      </button>
      <style>{`
        @media (max-width: 899px) {
          .eod-trigger-btn { bottom: calc(72px + env(safe-area-inset-bottom) + 8px) !important; }
        }
      `}</style>

      <EodPanel
        isOpen={isOpen && reviewDate === null}
        onClose={() => setIsOpen(false)}
        onOpenDayReview={openReview}
      />

      {reviewDate !== null && (
        <EodDayReview
          date={reviewDate}
          onBack={closeReview}
          onNavigate={navigateReview}
        />
      )}
    </>
  )
}

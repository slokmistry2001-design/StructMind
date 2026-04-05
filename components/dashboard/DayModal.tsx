'use client'

import { useEffect, useState } from 'react'
import type { DayEntry } from '@/lib/supabase/calendar'

interface DayModalProps {
  date: string   // YYYY-MM-DD
  onClose: () => void
}

export default function DayModal({ date, onClose }: DayModalProps) {
  const [entries, setEntries] = useState<DayEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/dashboard/calendar/day?date=${date}`)
      .then(r => r.json())
      .then(d => { setEntries(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [date])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const d = new Date(date + 'T12:00:00')
  const dateLabel = d.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  }).toUpperCase()

  // Group by flow
  const groups: Record<string, DayEntry[]> = {}
  entries.forEach(e => {
    if (!groups[e.flow]) groups[e.flow] = []
    groups[e.flow].push(e)
  })

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(10,7,3,0.75)',
          backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
          zIndex: 200,
          animation: 'dmFadeIn 0.2s ease forwards',
        }}
      />

      {/* Modal card */}
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '420px', maxWidth: 'calc(100vw - 32px)',
          background: 'var(--surface)',
          border: '1px solid #4A3828',
          borderRadius: '14px',
          padding: '24px',
          zIndex: 201,
          animation: 'dmModalIn 0.25s cubic-bezier(.34,1.56,.64,1) forwards',
          display: 'flex', flexDirection: 'column',
          maxHeight: '85vh',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px', flexShrink: 0 }}>
          <div>
            <p style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.75rem',
              color: '#C8B89A', textTransform: 'uppercase', letterSpacing: '0.06em',
              marginBottom: '6px',
            }}>
              {dateLabel}
            </p>
            <div style={{
              display: 'inline-flex', alignItems: 'center',
              background: '#2C2216', borderRadius: '5px', padding: '2px 8px',
              fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#8A7660',
            }}>
              {loading ? '…' : `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#6B5540', fontSize: '1.4rem', lineHeight: 1,
              padding: '0 4px', borderRadius: '4px',
              transition: 'color 0.15s ease', flexShrink: 0, marginTop: '-2px',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#6B5540' }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ overflowY: 'auto', flex: 1, maxHeight: '60vh' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton" style={{ height: '52px', borderRadius: '8px' }} />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', padding: '36px 0', gap: '12px',
            }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                border: '1px solid #3D2E1E', opacity: 0.4,
              }} />
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', color: '#6B5540' }}>
                Nothing logged this day
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {Object.entries(groups).map(([flow, flowEntries]) => (
                <div key={flow}>
                  {/* Flow header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                    <div style={{
                      width: '6px', height: '6px', borderRadius: '50%',
                      background: flowEntries[0].flowColor, flexShrink: 0,
                    }} />
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.6rem',
                      color: flowEntries[0].flowColor,
                      letterSpacing: '0.08em', textTransform: 'uppercase',
                    }}>
                      {flow}
                    </span>
                  </div>
                  {/* Entries */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {flowEntries.map((e, i) => (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '8px 10px',
                        background: 'var(--surface-elevated)',
                        borderRadius: '7px',
                        gap: '12px',
                      }}>
                        <div style={{ minWidth: 0 }}>
                          <p style={{
                            fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem',
                            color: '#C8B89A', marginBottom: e.detail ? '1px' : 0,
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {e.type}
                          </p>
                          {e.detail && (
                            <p style={{
                              fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem',
                              color: '#8A7660',
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                              {e.detail}
                            </p>
                          )}
                        </div>
                        {e.time && (
                          <span style={{
                            fontFamily: 'DM Mono, monospace', fontSize: '0.6rem',
                            color: '#55545A', flexShrink: 0,
                          }}>
                            {e.time}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes dmFadeIn  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes dmModalIn {
          from { opacity: 0; transform: translate(-50%, -50%) scale(0.92) }
          to   { opacity: 1; transform: translate(-50%, -50%) scale(1)    }
        }
      `}</style>
    </>
  )
}

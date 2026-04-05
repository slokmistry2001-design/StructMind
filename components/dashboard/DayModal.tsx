'use client'

import { useEffect, useRef, useState } from 'react'
import type { DayEntry } from '@/lib/supabase/calendar'

interface DayModalProps {
  date: string   // YYYY-MM-DD
  onClose: () => void
  demoEntries?: DayEntry[]
  clickPos?: { x: number; y: number }
}

export default function DayModal({ date, onClose, demoEntries, clickPos }: DayModalProps) {
  const [entries, setEntries] = useState<DayEntry[]>(demoEntries ?? [])
  const [loading, setLoading]   = useState(!demoEntries)
  const [pos, setPos]           = useState<{ top: number; left: number } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (demoEntries) return
    fetch(`/api/dashboard/calendar/day?date=${date}`)
      .then(r => r.json())
      .then(d => { setEntries(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [date, demoEntries])

  // Position near click, flip if near viewport edge
  useEffect(() => {
    if (!clickPos) return
    const W = 320
    const H = cardRef.current?.offsetHeight ?? 280
    const vw = window.innerWidth
    const vh = window.innerHeight

    let left = clickPos.x + 8
    if (left + W > vw - 12) left = clickPos.x - W - 14

    let top = clickPos.y - H / 2
    if (top + H > vh - 12) top = vh - H - 12
    if (top < 12) top = 12

    setPos({ top, left })
  }, [clickPos, loading])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const d = new Date(date + 'T12:00:00')
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()
  const dayNum  = d.getDate()
  const headerLabel = `${weekday} ${dayNum}`

  // Group by flow
  const groups: Record<string, DayEntry[]> = {}
  entries.forEach(e => {
    if (!groups[e.flow]) groups[e.flow] = []
    groups[e.flow].push(e)
  })
  const flowKeys = Object.keys(groups)

  // Positioning: if no clickPos → centered fallback
  const isCentered = !clickPos || !pos

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(10,7,3,0.6)',
          backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)',
          zIndex: 200,
          animation: 'dmFadeIn 0.15s ease forwards',
        }}
      />

      {/* Modal card */}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        style={isCentered ? {
          position: 'fixed', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '320px', maxWidth: 'calc(100vw - 24px)',
          background: '#1E1508',
          border: '1px solid #4A3828',
          borderRadius: '10px',
          padding: '14px 14px 12px',
          zIndex: 201,
          boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          animation: 'dmModalIn 0.2s cubic-bezier(.34,1.56,.64,1) forwards',
          maxHeight: '75vh',
          display: 'flex', flexDirection: 'column',
        } : {
          position: 'fixed',
          top: pos!.top,
          left: pos!.left,
          width: '320px', maxWidth: 'calc(100vw - 24px)',
          background: '#1E1508',
          border: '1px solid #4A3828',
          borderRadius: '10px',
          padding: '14px 14px 12px',
          zIndex: 201,
          boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
          animation: 'dmModalIn 0.2s cubic-bezier(.34,1.56,.64,1) forwards',
          maxHeight: '75vh',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: '10px', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
              fontWeight: 600, color: '#C8B89A',
              letterSpacing: '0.06em',
            }}>
              {headerLabel}
            </span>
            {!loading && (
              <span style={{
                fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                color: '#55545A', letterSpacing: '0.04em',
              }}>
                · {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#55545A', fontSize: '1.1rem', lineHeight: 1,
              padding: '0 2px', borderRadius: '3px',
              transition: 'color 0.15s ease', flexShrink: 0,
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#55545A' }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[70, 55, 80].map((w, i) => (
                <div key={i} style={{
                  height: '8px', borderRadius: '3px',
                  background: '#2C2010', width: `${w}%`,
                }}/>
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', padding: '24px 0', gap: '8px',
            }}>
              <div style={{
                width: '24px', height: '24px', borderRadius: '50%',
                border: '1px solid #3D2E1E', opacity: 0.4,
              }}/>
              <p style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem', color: '#55545A',
              }}>
                Nothing logged
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {flowKeys.map((flow, fi) => (
                <div key={flow}>
                  {/* Divider between flow groups */}
                  {fi > 0 && (
                    <div style={{ height: '1px', background: '#2C2010', margin: '8px 0' }}/>
                  )}

                  {/* Flow label */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}>
                    <div style={{
                      width: '5px', height: '5px', borderRadius: '50%',
                      background: groups[flow][0].flowColor, flexShrink: 0,
                    }}/>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                      color: groups[flow][0].flowColor,
                      letterSpacing: '0.1em', textTransform: 'uppercase',
                    }}>
                      {flow}
                    </span>
                  </div>

                  {/* Entries */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '10px' }}>
                    {groups[flow].map((e, i) => (
                      <div key={i}>
                        <p style={{
                          fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem',
                          fontWeight: 500, color: '#C8B89A',
                          lineHeight: 1.3,
                        }}>
                          {e.type}
                        </p>
                        {e.detail && (
                          <p style={{
                            fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem',
                            fontWeight: 400, color: '#6B5540',
                            lineHeight: 1.3, marginTop: '1px',
                          }}>
                            {e.detail}
                          </p>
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
          from { opacity: 0; transform: ${isCentered ? 'translate(-50%, -50%) ' : ''}scale(0.9) }
          to   { opacity: 1; transform: ${isCentered ? 'translate(-50%, -50%) ' : ''}scale(1) }
        }
      `}</style>
    </>
  )
}

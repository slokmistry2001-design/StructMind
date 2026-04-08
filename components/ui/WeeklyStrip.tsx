'use client'

import { useEffect, useState } from 'react'
import DayModal from '@/components/dashboard/DayModal'
import type { WeeklyDay } from '@/lib/supabase/calendar'

const DAY_ABBR = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

function pillFill(day: WeeklyDay): { bg: string; border: string } {
  const { logCount, isComplete } = day
  if (logCount === 0) return { bg: 'transparent', border: '1px solid var(--border-subtle)' }
  if (logCount <= 2)  return { bg: 'rgba(196,97,74,0.40)',  border: 'none' } // coral 40%
  if (logCount <= 4 && !isComplete) return { bg: 'rgba(184,137,58,0.60)', border: 'none' } // amber 60%
  if (isComplete && logCount >= 5)  return { bg: 'rgba(46,125,50,0.90)',   border: 'none' } // bright green 90%
  if (isComplete)                   return { bg: 'rgba(76,175,80,0.60)',   border: 'none' } // light green 60%
  return { bg: 'rgba(184,137,58,0.60)', border: 'none' } // amber fallback
}

export default function WeeklyStrip() {
  const [days, setDays]     = useState<WeeklyDay[]>([])
  const [loading, setLoading] = useState(true)
  const [todayStr, setTodayStr] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    const now = new Date()
    const d = new Date(now)
    d.setHours(12, 0, 0, 0)
    setTodayStr(d.toISOString().slice(0, 10))

    fetch('/api/dashboard/calendar/week')
      .then(r => r.json())
      .then(data => { setDays(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <>
      <div className="weekly-strip" style={{
        position: 'sticky',
        top: '52px',
        zIndex: 40,
        background: 'rgba(34,26,15,0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '8px 12px',
        display: 'flex',
        gap: '6px',
        marginLeft: 'calc(-1 * var(--padding-mobile))',
        marginRight: 'calc(-1 * var(--padding-mobile))',
        marginBottom: '12px',
      }}>
        {loading
          ? Array.from({ length: 7 }).map((_, i) => (
              <div key={i} style={{
                flex: 1,
                height: '52px',
                borderRadius: '10px',
                background: 'var(--surface-elevated)',
                animation: 'strip-pulse 1.4s ease infinite',
                animationDelay: `${i * 80}ms`,
              }} />
            ))
          : days.map((day, i) => {
              const { bg, border } = pillFill(day)
              const isToday = day.date === todayStr
              const dateNum = parseInt(day.date.slice(8), 10)
              const isPast  = day.date <= todayStr

              return (
                <button
                  key={day.date}
                  onClick={() => isPast ? setSelected(day.date) : undefined}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '6px 4px',
                    borderRadius: '10px',
                    background: bg,
                    border: isToday ? '2px solid var(--text-primary)' : border,
                    cursor: isPast ? 'pointer' : 'default',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '3px',
                    position: 'relative',
                    transition: 'transform 0.15s ease, opacity 0.15s ease',
                    opacity: !isPast && day.date !== todayStr ? 0.45 : 1,
                  }}
                  aria-label={`${DAY_ABBR[i]} ${dateNum}`}
                >
                  {/* EOD dog-ear triangle */}
                  {day.isEODSigned && (
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: 0,
                      height: 0,
                      borderStyle: 'solid',
                      borderWidth: '0 10px 10px 0',
                      borderColor: `transparent var(--accent-amber) transparent transparent`,
                      borderTopRightRadius: '10px',
                    }} />
                  )}

                  <span style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '9px',
                    fontWeight: 500,
                    color: 'var(--text-tertiary)',
                    letterSpacing: '0.04em',
                    lineHeight: 1,
                  }}>
                    {DAY_ABBR[i]}
                  </span>
                  <span style={{
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    lineHeight: 1,
                  }}>
                    {dateNum}
                  </span>
                </button>
              )
            })
        }
      </div>

      {selected && (
        <DayModal
          date={selected}
          onClose={() => setSelected(null)}
        />
      )}

      <style>{`
        @keyframes strip-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </>
  )
}

'use client'

import { useEffect, useState } from 'react'
import DayModal from '@/components/dashboard/DayModal'
import type { WeeklyDay } from '@/lib/supabase/calendar'

const DAY_ABBR = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

const MONTH_SHORT = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']

// Change 2: 0-log case now uses warm subtle fill instead of transparent
function pillFill(day: WeeklyDay): { bg: string; border: string } {
  const { logCount, isComplete } = day
  if (logCount === 0) return { bg: 'rgba(200,184,154,0.08)', border: '1px solid var(--border-subtle)' }
  if (logCount <= 2)  return { bg: 'rgba(196,97,74,0.40)',   border: 'none' }
  if (logCount <= 4 && !isComplete) return { bg: 'rgba(184,137,58,0.60)', border: 'none' }
  if (isComplete && logCount >= 5)  return { bg: 'rgba(46,125,50,0.90)',  border: 'none' }
  if (isComplete)                   return { bg: 'rgba(76,175,80,0.60)',  border: 'none' }
  return { bg: 'rgba(184,137,58,0.60)', border: 'none' }
}

// Change 1: format Monday date → "APR 7"
function formatWeekOf(mondayDate: string): string {
  const d = new Date(mondayDate + 'T12:00:00')
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`
}

export default function WeeklyStrip() {
  const [days, setDays]       = useState<WeeklyDay[]>([])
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

  // Change 1: derive "WEEK OF" label from first day (Monday)
  const weekOfLabel = days[0] ? `WEEK OF ${formatWeekOf(days[0].date)}` : ''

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
        padding: '6px 12px 8px',
        marginLeft: 'calc(-1 * var(--padding-mobile))',
        marginRight: 'calc(-1 * var(--padding-mobile))',
        marginBottom: '12px',
      }}>

        {/* Change 1: "WEEK OF" label row */}
        <div style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '8px',
          fontWeight: 500,
          color: 'var(--text-tertiary)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          marginBottom: '6px',
          lineHeight: 1,
          minHeight: '10px',
        }}>
          {!loading && weekOfLabel}
        </div>

        {/* Pills row */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {loading
            ? Array.from({ length: 7 }).map((_, i) => (
                <div key={i} style={{
                  flex: 1,
                  minHeight: '52px',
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
                      // Change 3: explicit minHeight
                      minHeight: '52px',
                      padding: '6px 0',
                      borderRadius: '10px',
                      background: bg,
                      // Change 5: background transition added
                      transition: 'transform 0.15s ease, opacity 0.15s ease, background 0.2s ease',
                      border: isToday ? '2px solid var(--text-primary)' : border,
                      cursor: isPast ? 'pointer' : 'default',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      position: 'relative',
                      overflow: 'visible',
                      opacity: !isPast && !isToday ? 0.45 : 1,
                    }}
                    aria-label={`${DAY_ABBR[i]} ${dateNum}`}
                  >
                    {/* EOD: gold circle checkmark badge, proud of pill corner */}
                    {day.isEODSigned && (
                      <div style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        background: 'var(--accent-amber)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 2,
                      }}>
                        <svg width="8" height="8" viewBox="0 0 7 7" fill="none">
                          <path d="M1 3.5L2.8 5.5L6 1.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    )}

                    <span style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '9px',
                      fontWeight: 500,
                      color: 'var(--text-tertiary)',
                      letterSpacing: '0.04em',
                      lineHeight: 1,
                      textTransform: 'uppercase',
                    }}>
                      {DAY_ABBR[i]}
                    </span>

                    {/* Change 3: date number 16px */}
                    <span style={{
                      fontFamily: 'DM Sans, sans-serif',
                      fontSize: '16px',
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

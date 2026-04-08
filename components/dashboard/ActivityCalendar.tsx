'use client'

import { useEffect, useState } from 'react'
import DayModal from './DayModal'
import type { CalendarDay } from '@/lib/supabase/calendar'

// ── Intensity fill ────────────────────────────────────────────────────────────

interface CellStyle { bg: string; border: string; textColor: string }

// Auto-contrast text based on fill intensity
function getDateTextColor(logCount: number, isComplete: boolean): string {
  if (logCount === 0) return 'var(--text-tertiary)'
  if (logCount >= 5 && isComplete) return '#ffffff'
  if (logCount >= 3 && isComplete) return '#ffffff'
  if (logCount >= 3) return '#ffffff'
  return 'var(--text-primary)'
}

function cellStyle(count: number, isComplete: boolean): CellStyle {
  if (count === 0) return {
    bg: 'rgba(200,184,154,0.08)',
    // Improvement A: border-emphasis for empty cells — more readable grid
    border: '1px solid var(--border-emphasis)',
    textColor: 'var(--text-tertiary)',
  }
  if (count <= 2) return {
    bg: 'rgba(196,97,74,0.40)',
    border: 'none',
    textColor: 'rgba(200,184,154,0.85)',
  }
  if (count <= 4 && !isComplete) return {
    bg: 'rgba(184,137,58,0.60)',
    border: 'none',
    textColor: 'rgba(200,184,154,0.85)',
  }
  if (isComplete && count >= 5) return {
    bg: 'rgba(46,125,50,0.90)',
    border: 'none',
    textColor: 'rgba(200,184,154,0.95)',
  }
  if (isComplete) return {
    bg: 'rgba(76,175,80,0.60)',
    border: 'none',
    textColor: 'rgba(200,184,154,0.85)',
  }
  return {
    bg: 'rgba(184,137,58,0.60)',
    border: 'none',
    textColor: 'rgba(200,184,154,0.85)',
  }
}

// ── Constants ─────────────────────────────────────────────────────────────────

const DAY_LABELS  = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const MONTH_NAMES = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function firstDayOffset(year: number, month: number) {
  const jsDay = new Date(year, month, 1).getDay()
  return jsDay === 0 ? 6 : jsDay - 1
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ActivityCalendar() {
  const [viewYear,  setViewYear]  = useState(0)
  const [viewMonth, setViewMonth] = useState(0)
  const [todayStr,  setTodayStr]  = useState('')
  const [calData,   setCalData]   = useState<CalendarDay[]>([])
  const [loading,   setLoading]   = useState(true)
  const [eodDates,  setEodDates]  = useState<Set<string>>(new Set())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [clickPos,     setClickPos]     = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const now = new Date()
    setViewYear(now.getFullYear())
    setViewMonth(now.getMonth())
    const d = new Date(now)
    d.setHours(12, 0, 0, 0)
    setTodayStr(d.toISOString().slice(0, 10))
  }, [])

  useEffect(() => {
    if (viewYear === 0) return
    setLoading(true)
    const start = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`
    const end   = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(daysInMonth(viewYear, viewMonth)).padStart(2, '0')}`
    fetch(`/api/dashboard/calendar?start=${start}&end=${end}`)
      .then(r => r.json())
      .then((data: CalendarDay[]) => { setCalData(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [viewYear, viewMonth])

  useEffect(() => {
    fetch('/api/dashboard/calendar/week')
      .then(r => r.json())
      .then((data: Array<{ date: string; isEODSigned: boolean }>) => {
        if (!Array.isArray(data)) return
        setEodDates(new Set(data.filter(d => d.isEODSigned).map(d => d.date)))
      })
      .catch(() => {})
  }, [])

  if (viewYear === 0) return null

  const curYear  = new Date().getFullYear()
  const curMonth = new Date().getMonth()
  const isCurrentMonth = viewYear === curYear && viewMonth === curMonth

  const countMap: Record<string, number> = {}
  calData.forEach(d => { countMap[d.date] = d.count })

  // Change 13: nav arrow hover handlers
  function navHoverOn(e: React.MouseEvent<HTMLButtonElement>) {
    (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-elevated)'
  }
  function navHoverOff(e: React.MouseEvent<HTMLButtonElement>) {
    (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
  }

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  function nextMonth() {
    if (isCurrentMonth) return
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  // Build cell list
  const totalDays  = daysInMonth(viewYear, viewMonth)
  const leadOffset = firstDayOffset(viewYear, viewMonth)
  const prevYear   = viewMonth === 0 ? viewYear - 1 : viewYear
  const prevMon    = viewMonth === 0 ? 11 : viewMonth - 1
  const prevTotal  = daysInMonth(prevYear, prevMon)

  interface Cell { dateStr: string; day: number; type: 'prev' | 'current' | 'next' }
  const cells: Cell[] = []

  for (let i = leadOffset - 1; i >= 0; i--) {
    const d  = prevTotal - i
    const m  = String(prevMon + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    cells.push({ dateStr: `${prevYear}-${m}-${dd}`, day: d, type: 'prev' })
  }
  for (let d = 1; d <= totalDays; d++) {
    const m  = String(viewMonth + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    cells.push({ dateStr: `${viewYear}-${m}-${dd}`, day: d, type: 'current' })
  }
  const rem = cells.length % 7
  if (rem !== 0) {
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear
    const nextMon  = viewMonth === 11 ? 0 : viewMonth + 1
    for (let d = 1; d <= 7 - rem; d++) {
      const m  = String(nextMon + 1).padStart(2, '0')
      const dd = String(d).padStart(2, '0')
      cells.push({ dateStr: `${nextYear}-${m}-${dd}`, day: d, type: 'next' })
    }
  }

  function handleClick(e: React.MouseEvent, cell: Cell) {
    if (cell.type !== 'current') return
    if (cell.dateStr > todayStr) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setClickPos({ x: rect.right + 6, y: rect.top + rect.height / 2 })
    setSelectedDate(cell.dateStr)
  }

  // Change 9: fixed 32×32 grid
  const CELL = 32
  const GAP  = 3

  return (
    <div style={{
      background: '#1E1508',
      border: '1px solid #2C2010',
      borderRadius: '8px',
      backdropFilter: 'blur(2px)',
      WebkitBackdropFilter: 'blur(2px)',
      boxShadow: 'inset 0 1px 0 rgba(200,184,154,0.04)',
      padding: '6px',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
      overflow: 'visible',
    }}>

      {/* Change 13: nav arrows — 28×28 tap targets with hover bg */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0, marginBottom: '5px',
        // grid width = 7*32 + 6*3 = 242px
        width: `${7 * CELL + 6 * GAP}px`,
      }}>
        <button
          onClick={prevMonth}
          onMouseEnter={navHoverOn}
          onMouseLeave={navHoverOff}
          style={{
            width: '28px', height: '28px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 'none', cursor: 'pointer',
            borderRadius: '4px', transition: 'background 0.15s ease',
            // Change 14: 10px font, var(--text-secondary)
            fontFamily: 'DM Mono, monospace', fontSize: '14px',
            color: 'var(--text-secondary)',
          }}
          aria-label="Previous month"
        >‹</button>

        {/* Change 14: month header 10px, var(--text-secondary) */}
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '10px',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          letterSpacing: '0.1em',
          userSelect: 'none',
        }}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>

        <button
          onClick={nextMonth}
          disabled={isCurrentMonth}
          onMouseEnter={e => { if (!isCurrentMonth) navHoverOn(e) }}
          onMouseLeave={navHoverOff}
          style={{
            width: '28px', height: '28px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 'none',
            cursor: isCurrentMonth ? 'default' : 'pointer',
            borderRadius: '4px', transition: 'background 0.15s ease',
            fontFamily: 'DM Mono, monospace', fontSize: '14px',
            color: isCurrentMonth ? '#2C2010' : 'var(--text-secondary)',
          }}
          aria-label="Next month"
        >›</button>
      </div>

      {/* Change 14: day labels 8px */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(7, ${CELL}px)`,
        gap: `${GAP}px`,
        marginBottom: '4px',
        flexShrink: 0,
      }}>
        {DAY_LABELS.map((l, i) => (
          <div key={i} style={{
            width: `${CELL}px`,
            fontFamily: 'DM Mono, monospace',
            fontSize: '8px',
            fontWeight: 500,
            color: 'var(--text-tertiary)',
            textAlign: 'center',
            lineHeight: 1,
          }}>
            {l}
          </div>
        ))}
      </div>

      {/* Change 8+9: rounded squares, fixed 32×32 grid */}
      {loading ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(7, ${CELL}px)`,
          gap: `${GAP}px`,
        }}>
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} style={{
              width: `${CELL}px`,
              height: `${CELL}px`,
              // Change 8: rounded squares in skeleton too
              borderRadius: '6px',
              background: 'rgba(200,184,154,0.08)',
              border: '1px solid var(--border-subtle)',
            }} />
          ))}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          // Change 9: fixed 32px columns
          gridTemplateColumns: `repeat(7, ${CELL}px)`,
          gap: `${GAP}px`,
        }}>
          {cells.map((cell, i) => {
            const isOverflow  = cell.type !== 'current'
            const isToday     = !isOverflow && cell.dateStr === todayStr
            const isFuture    = !isOverflow && cell.dateStr > todayStr
            const isPast      = !isOverflow && !isToday && !isFuture
            const isClickable = isPast || isToday

            const count      = isOverflow ? 0 : (countMap[cell.dateStr] ?? 0)
            const isComplete = count >= 3

            // Change 7: future cells use warm fill too
            const { bg, border, textColor } = isOverflow
              ? { bg: 'transparent', border: '1px solid #1E1810', textColor: '#2C2010' }
              : isFuture
              ? { bg: 'rgba(200,184,154,0.08)', border: '1px solid var(--border-emphasis)', textColor: '#3D2E1E' }
              : cellStyle(count, isComplete)

            const isEOD = !isOverflow && eodDates.has(cell.dateStr)

            return (
              <div
                key={i}
                onClick={isClickable ? e => handleClick(e, cell) : undefined}
                // Change 16: pointer on all clickable squares
                className={
                  isToday    ? 'cal-sq cal-today' :
                  isClickable ? 'cal-sq cal-past' :
                  'cal-sq'
                }
                style={{
                  // Change 9: fixed 32×32
                  width:  `${CELL}px`,
                  height: `${CELL}px`,
                  // Change 8: rounded square
                  borderRadius: '6px',
                  // Change 10: always use bg (today border + fill coexist)
                  background: bg,
                  // Change 10: today border → var(--text-primary)
                  border: isToday ? '2px solid var(--text-primary)' : border,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: isFuture ? 0.5 : isOverflow ? 0.25 : 1,
                  // Change 12: transition for hover
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  boxSizing: 'border-box',
                  position: 'relative',
                  overflow: 'visible',
                  cursor: isClickable ? 'pointer' : 'default',
                }}
              >
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '11px',
                  fontWeight: isToday ? 700 : 500,
                  color: isToday
                    ? 'var(--text-primary)'
                    : isOverflow
                    ? '#2C2010'
                    : getDateTextColor(count, isComplete),
                  lineHeight: 1,
                  pointerEvents: 'none',
                  position: 'relative',
                  zIndex: 1,
                }}>
                  {cell.day}
                </span>

                {/* EOD: gold circle checkmark badge — proud of corner */}
                {isEOD && (
                  <div style={{
                    position: 'absolute',
                    top: '-5px',
                    right: '-5px',
                    width: '13px',
                    height: '13px',
                    borderRadius: '50%',
                    background: 'var(--accent-amber)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 2,
                  }}>
                    <svg width="7" height="7" viewBox="0 0 7 7" fill="none">
                      <path d="M1 3.5L2.8 5.5L6 1.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {selectedDate && (
        <DayModal
          date={selectedDate}
          onClose={() => { setSelectedDate(null); setClickPos(null) }}
          clickPos={clickPos ?? undefined}
        />
      )}

      <style>{`
        .cal-sq { cursor: default; }
        .cal-today:hover,
        .cal-past:hover {
          transform: scale(1.12);
          box-shadow:
            0 0 0 1px var(--accent-amber),
            0 0 12px rgba(184,137,58,0.5),
            0 0 24px rgba(184,137,58,0.2);
          transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
          z-index: 10;
          position: relative;
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}

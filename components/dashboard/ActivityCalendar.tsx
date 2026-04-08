'use client'

import { useEffect, useState } from 'react'
import DayModal from './DayModal'
import type { CalendarDay } from '@/lib/supabase/calendar'

// ── Intensity fill ────────────────────────────────────────────────────────────

interface CellStyle { bg: string; border: string; textColor: string }

function cellStyle(count: number, isComplete: boolean): CellStyle {
  if (count === 0) return {
    bg: 'transparent',
    border: '1px solid var(--border-subtle)',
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

// Returns Mon=0 … Sun=6
function firstDayOffset(year: number, month: number) {
  const jsDay = new Date(year, month, 1).getDay()
  return jsDay === 0 ? 6 : jsDay - 1
}

// ISO week Monday for a given date
function mondayOf(date: Date): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(12, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ActivityCalendar() {
  const [viewYear,  setViewYear]  = useState(0)
  const [viewMonth, setViewMonth] = useState(0)
  const [todayStr,  setTodayStr]  = useState('')
  const [calData,   setCalData]   = useState<CalendarDay[]>([])
  const [loading,   setLoading]   = useState(true)

  // Weekly EOD data (for dog-ear): keyed by date
  const [eodDates, setEodDates] = useState<Set<string>>(new Set())

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [clickPos,     setClickPos]     = useState<{ x: number; y: number } | null>(null)

  // Init date
  useEffect(() => {
    const now = new Date()
    setViewYear(now.getFullYear())
    setViewMonth(now.getMonth())
    const d = new Date(now)
    d.setHours(12, 0, 0, 0)
    setTodayStr(d.toISOString().slice(0, 10))
  }, [])

  // Fetch calendar data whenever month changes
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

  // Fetch current week EOD signed days
  useEffect(() => {
    fetch('/api/dashboard/calendar/week')
      .then(r => r.json())
      .then((data: Array<{ date: string; isEODSigned: boolean }>) => {
        if (!Array.isArray(data)) return
        const signed = new Set(data.filter(d => d.isEODSigned).map(d => d.date))
        setEodDates(signed)
      })
      .catch(() => {})
  }, [])

  if (viewYear === 0) return null

  const curYear   = new Date().getFullYear()
  const curMonth  = new Date().getMonth()
  const isCurrentMonth = viewYear === curYear && viewMonth === curMonth

  // Build count map
  const countMap: Record<string, number> = {}
  calData.forEach(d => { countMap[d.date] = d.count })

  // Navigation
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
    const toFill   = 7 - rem
    for (let d = 1; d <= toFill; d++) {
      const m  = String(nextMon + 1).padStart(2, '0')
      const dd = String(d).padStart(2, '0')
      cells.push({ dateStr: `${nextYear}-${m}-${dd}`, day: d, type: 'next' })
    }
  }

  const numRows = cells.length / 7

  function handleClick(e: React.MouseEvent, cell: Cell) {
    if (cell.type !== 'current') return
    if (cell.dateStr > todayStr) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setClickPos({ x: rect.right + 6, y: rect.top + rect.height / 2 })
    setSelectedDate(cell.dateStr)
  }

  // For current week, get the week's monday to determine which days show EOD
  const weekMonday = mondayOf(new Date())

  return (
    <div style={{
      background: '#1E1508',
      border: '1px solid #2C2010',
      borderRadius: '8px',
      backdropFilter: 'blur(2px)',
      WebkitBackdropFilter: 'blur(2px)',
      boxShadow: 'inset 0 1px 0 rgba(200,184,154,0.04)',
      padding: '6px',
      height: '100%',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
      overflow: 'hidden',
    }}>

      {/* Month nav */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0, marginBottom: '4px',
      }}>
        <button
          onClick={prevMonth}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Mono, monospace', fontSize: '11px', color: '#6B5540', padding: '0 4px', transition: 'color 0.15s ease' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#6B5540' }}
          aria-label="Previous month"
        >‹</button>

        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', fontWeight: 600, color: '#6B5540', letterSpacing: '0.1em', userSelect: 'none' }}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>

        <button
          onClick={nextMonth}
          disabled={isCurrentMonth}
          style={{ background: 'none', border: 'none', cursor: isCurrentMonth ? 'default' : 'pointer', fontFamily: 'DM Mono, monospace', fontSize: '11px', color: isCurrentMonth ? '#2C2010' : '#6B5540', padding: '0 4px', transition: 'color 0.15s ease' }}
          onMouseEnter={e => { if (!isCurrentMonth) (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = isCurrentMonth ? '#2C2010' : '#6B5540' }}
          aria-label="Next month"
        >›</button>
      </div>

      {/* Day labels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '3px', flexShrink: 0 }}>
        {DAY_LABELS.map((l, i) => (
          <div key={i} style={{ fontFamily: 'DM Mono, monospace', fontSize: '9px', fontWeight: 500, color: 'var(--text-tertiary)', textAlign: 'center', lineHeight: 1 }}>
            {l}
          </div>
        ))}
      </div>

      {/* Circle grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', alignContent: 'start' }}>
          {Array.from({ length: numRows * 7 || 35 }).map((_, i) => (
            <div key={i} style={{ aspectRatio: '1/1', borderRadius: '50%', background: 'var(--surface-elevated)', opacity: 0.4 }} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', alignContent: 'start' }}>
          {cells.map((cell, i) => {
            const isOverflow = cell.type !== 'current'
            const isToday    = !isOverflow && cell.dateStr === todayStr
            const isFuture   = !isOverflow && cell.dateStr > todayStr
            const isPast     = !isOverflow && !isToday && !isFuture
            const isClickable = isPast || isToday

            const count = isOverflow ? 0 : (countMap[cell.dateStr] ?? 0)
            const isComplete = count >= 3
            const { bg, border, textColor } = isOverflow
              ? { bg: 'transparent', border: '1px solid #1E1810', textColor: '#2C2010' }
              : isFuture
              ? { bg: 'transparent', border: '1px solid var(--border-subtle)', textColor: '#3D2E1E' }
              : cellStyle(count, isComplete)

            const isEOD = !isOverflow && eodDates.has(cell.dateStr)

            return (
              <div
                key={i}
                onClick={isClickable ? e => handleClick(e, cell) : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isClickable ? 'pointer' : 'default',
                  position: 'relative',
                }}
              >
                {/* Circle */}
                <div
                  className={isToday ? 'cal-circle cal-today' : isClickable ? 'cal-circle cal-past' : 'cal-circle'}
                  style={{
                    width: '100%',
                    aspectRatio: '1/1',
                    borderRadius: '50%',
                    background: isToday && count === 0 ? 'transparent' : bg,
                    border: isToday ? '2px solid #C8B89A' : border,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: isFuture ? 0.4 : 1,
                    transition: 'transform 0.15s cubic-bezier(.34,1.56,.64,1)',
                    boxSizing: 'border-box',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <span style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '8px',
                    fontWeight: isToday ? 700 : 400,
                    color: isToday ? '#C8B89A' : textColor,
                    lineHeight: 1,
                    pointerEvents: 'none',
                  }}>
                    {cell.day}
                  </span>

                  {/* EOD dog-ear — 8×8 triangle in top-right of circle */}
                  {isEOD && (
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: 0,
                      height: 0,
                      borderStyle: 'solid',
                      borderWidth: '0 8px 8px 0',
                      borderColor: `transparent var(--accent-amber) transparent transparent`,
                    }} />
                  )}
                </div>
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
        .cal-today:hover { transform: scale(1.12); box-shadow: 0 0 8px rgba(200,184,154,0.2); }
        .cal-past:hover  { transform: scale(1.07); opacity: 0.8 !important; }
      `}</style>
    </div>
  )
}

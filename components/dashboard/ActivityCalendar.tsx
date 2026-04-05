'use client'

import { useEffect, useState } from 'react'
import DayModal from './DayModal'
import type { DayEntry } from '@/lib/supabase/calendar'

// ── Fill style by entry count ─────────────────────────────────────────────────

interface CellStyle { bg: string; border: string; numColor: string }

function countStyle(count: number): CellStyle {
  if (count === 0) return { bg: 'transparent', border: '1px solid #3D2E1E', numColor: '#55545A' }
  if (count <= 2)  return { bg: '#6B3525', border: 'none', numColor: 'rgba(200,184,154,0.8)' }
  if (count <= 4)  return { bg: '#7A5818', border: 'none', numColor: 'rgba(200,184,154,0.8)' }
  if (count <= 6)  return { bg: '#3D6B25', border: 'none', numColor: 'rgba(200,184,154,0.8)' }
  return               { bg: '#2A5518', border: 'none', numColor: 'rgba(200,184,154,0.9)' }
}

// ── Demo data keyed by day-of-month (April 2026) ──────────────────────────────

const DEMO_COUNTS: Record<number, number> = {
  1: 4, 2: 7, 3: 3, 4: 5,
  6: 2, 8: 6, 9: 4, 10: 1, 11: 3, 12: 7,
  14: 5, 15: 2, 16: 8, 17: 3, 19: 4,
  20: 6, 21: 1, 22: 3, 24: 7, 25: 2, 26: 5,
  27: 1, 28: 4, 30: 3,
}

// Future todo dots keyed by day-of-month (April 2026)
const DEMO_TODO_DOTS: Record<number, string[]> = {
  7:  ['Book Italy tickets'],
  10: ['Pay car insurance', 'Call mom'],
  14: ['Submit MHA assignment'],
  18: ['Research Supabase pricing'],
}

const DEMO_DAY_ENTRIES: DayEntry[] = [
  { flow: 'Health',    flowColor: '#B84A4A', type: 'Push day',   detail: '185lb bench, 3×8',                time: '' },
  { flow: 'Nutrition', flowColor: '#B8A83A', type: 'Lunch',      detail: 'Chicken rice bowl · 45g protein', time: '' },
  { flow: 'Reading',   flowColor: '#8AAA5A', type: 'Reading',    detail: 'Psychology of Money · pp.142–158', time: '' },
  { flow: 'Academic',  flowColor: '#3A8A8A', type: 'MHA',        detail: 'Module 3 notes reviewed',         time: '' },
  { flow: 'Work',      flowColor: '#3A5F8A', type: 'Work Log',   detail: 'Q2 report drafted, sent to team', time: '' },
]

// ── Constants ─────────────────────────────────────────────────────────────────

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

// Returns Mon=0 … Sun=6 for first day of month
function firstDayOfMonth(year: number, month: number): number {
  const jsDay = new Date(year, month, 1).getDay()
  return jsDay === 0 ? 6 : jsDay - 1
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ActivityCalendar() {
  const [viewYear,  setViewYear]  = useState(0)
  const [viewMonth, setViewMonth] = useState(0)
  const [todayStr,  setTodayStr]  = useState('')

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [demoEntries,  setDemoEntries]  = useState<DayEntry[] | null>(null)
  const [clickPos,     setClickPos]     = useState<{ x: number; y: number } | null>(null)
  const [hoveredTodo,  setHoveredTodo]  = useState<string | null>(null)

  useEffect(() => {
    const now = new Date()
    setViewYear(now.getFullYear())
    setViewMonth(now.getMonth())
    const d = new Date(now)
    d.setHours(12, 0, 0, 0)
    setTodayStr(d.toISOString().slice(0, 10))
  }, [])

  // Loading guard AFTER all hooks — no early returns before this point
  if (viewYear === 0) return null

  const curYear  = new Date().getFullYear()
  const curMonth = new Date().getMonth()

  // ── Navigation ──────────────────────────────────────────────────────────────

  const isCurrentMonth = viewYear === curYear && viewMonth === curMonth

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }

  function nextMonth() {
    if (isCurrentMonth) return
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  // ── Build cell list ─────────────────────────────────────────────────────────
  // Each cell: { dateStr, type: 'prev' | 'current' | 'next', day }

  const totalDays  = daysInMonth(viewYear, viewMonth)
  const leadOffset = firstDayOfMonth(viewYear, viewMonth)  // Mon-aligned

  // Previous month overflow
  const prevYear  = viewMonth === 0 ? viewYear - 1 : viewYear
  const prevMon   = viewMonth === 0 ? 11 : viewMonth - 1
  const prevTotal = daysInMonth(prevYear, prevMon)

  interface Cell {
    dateStr: string
    day: number
    type: 'prev' | 'current' | 'next'
  }

  const cells: Cell[] = []

  for (let i = leadOffset - 1; i >= 0; i--) {
    const d = prevTotal - i
    const m = String(prevMon + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    cells.push({ dateStr: `${prevYear}-${m}-${dd}`, day: d, type: 'prev' })
  }
  for (let d = 1; d <= totalDays; d++) {
    const m  = String(viewMonth + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    cells.push({ dateStr: `${viewYear}-${m}-${dd}`, day: d, type: 'current' })
  }
  // Fill trailing cells to complete the last row
  const remainder = cells.length % 7
  if (remainder !== 0) {
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear
    const nextMon  = viewMonth === 11 ? 0 : viewMonth + 1
    const toFill   = 7 - remainder
    for (let d = 1; d <= toFill; d++) {
      const m  = String(nextMon + 1).padStart(2, '0')
      const dd = String(d).padStart(2, '0')
      cells.push({ dateStr: `${nextYear}-${m}-${dd}`, day: d, type: 'next' })
    }
  }

  // ── Click handler ───────────────────────────────────────────────────────────

  function handleClick(e: React.MouseEvent, cell: Cell) {
    if (cell.type !== 'current') return
    if (cell.dateStr > todayStr) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setClickPos({ x: rect.right + 6, y: rect.top + rect.height / 2 })
    // Demo: use count to decide whether to show entries
    const isApril2026 = viewYear === 2026 && viewMonth === 3
    const count = isApril2026 ? (DEMO_COUNTS[cell.day] ?? 0) : 0
    setSelectedDate(cell.dateStr)
    setDemoEntries(count > 0 ? DEMO_DAY_ENTRIES : null)
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  const isApril2026 = viewYear === 2026 && viewMonth === 3

  return (
    <div style={{
      background: '#1E1508',
      border: '1px solid #2C2010',
      borderRadius: '8px',
      backdropFilter: 'blur(2px)',
      WebkitBackdropFilter: 'blur(2px)',
      boxShadow: 'inset 0 1px 0 rgba(200,184,154,0.04)',
      padding: '14px',
      minHeight: '260px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      boxSizing: 'border-box',
    }}>

      {/* Navigation header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '10px',
        flexShrink: 0,
      }}>
        <button
          onClick={prevMonth}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: 'DM Mono, monospace', fontSize: '16px',
            color: '#6B5540', lineHeight: 1, padding: '0 4px',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#6B5540' }}
          aria-label="Previous month"
        >
          ‹
        </button>

        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.625rem',
          fontWeight: 600,
          color: '#6B5540',
          letterSpacing: '0.1em',
          userSelect: 'none',
        }}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>

        <button
          onClick={nextMonth}
          style={{
            background: 'none', border: 'none',
            cursor: isCurrentMonth ? 'default' : 'pointer',
            fontFamily: 'DM Mono, monospace', fontSize: '16px',
            color: isCurrentMonth ? '#2C2010' : '#6B5540',
            lineHeight: 1, padding: '0 4px',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={e => {
            if (!isCurrentMonth) (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.color = isCurrentMonth ? '#2C2010' : '#6B5540'
          }}
          aria-label="Next month"
          disabled={isCurrentMonth}
        >
          ›
        </button>
      </div>

      {/* Weekday labels */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        marginBottom: '6px',
        flexShrink: 0,
      }}>
        {DAY_LABELS.map((l, i) => (
          <div key={i} style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.5rem',
            fontWeight: 500,
            color: '#8A7660',
            textAlign: 'center',
          }}>
            {l}
          </div>
        ))}
      </div>

      {/* Circle grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '4px',
        flex: 1,
      }}>
        {cells.map((cell, i) => {
          // Overflow cells
          if (cell.type !== 'current') {
            return (
              <div key={i} style={{
                aspectRatio: '1',
                borderRadius: '50%',
                background: 'transparent',
                border: '1px solid #2C2010',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.5rem',
                  fontWeight: 400,
                  color: '#2C2010',
                }}>
                  {cell.day}
                </span>
              </div>
            )
          }

          // Current month cells
          const isToday  = cell.dateStr === todayStr
          const isFuture = cell.dateStr > todayStr
          const isPast   = cell.dateStr < todayStr

          const count = isApril2026 ? (DEMO_COUNTS[cell.day] ?? 0) : 0
          const { bg, border, numColor } = countStyle(count)

          // Today overrides
          const circleBg     = isToday ? 'rgba(200,184,154,0.1)' : isFuture ? 'transparent' : bg
          const circleBorder = isToday ? '2px solid #C8B89A'     : isFuture ? '1px solid #3D2E1E' : border
          const textColor    = isToday ? '#C8B89A'                : isFuture ? '#3D2E1E' : numColor
          const textWeight   = isToday ? 700 : 400
          const futureOpacity = isFuture ? 0.4 : 1

          const hasTodoDot = isFuture && isApril2026 && !!(DEMO_TODO_DOTS[cell.day])
          const todoDotTitles = hasTodoDot ? DEMO_TODO_DOTS[cell.day] : null

          const isClickable = (isPast || isToday)
          const className = isToday ? 'cal-today' : isClickable ? 'cal-past' : undefined

          return (
            <div key={i} style={{ position: 'relative', aspectRatio: '1' }}>
              <div
                onClick={isClickable ? e => handleClick(e, cell) : undefined}
                className={className}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background: circleBg,
                  border: circleBorder,
                  cursor: isClickable ? 'pointer' : 'default',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'transform 0.15s cubic-bezier(.34,1.56,.64,1), box-shadow 0.15s ease',
                  opacity: futureOpacity,
                  boxSizing: 'border-box',
                }}
              >
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.5625rem',
                  fontWeight: textWeight,
                  color: textColor,
                  lineHeight: 1,
                  marginTop: hasTodoDot ? '-2px' : undefined,
                  pointerEvents: 'none',
                }}>
                  {cell.day}
                </span>

                {hasTodoDot && (
                  <div
                    onMouseEnter={() => setHoveredTodo(cell.dateStr)}
                    onMouseLeave={() => setHoveredTodo(null)}
                    style={{
                      width: '3px', height: '3px', borderRadius: '50%',
                      background: '#9C4A32', marginTop: '1px',
                    }}
                  />
                )}
              </div>

              {/* Todo tooltip */}
              {hasTodoDot && hoveredTodo === cell.dateStr && (
                <div style={{
                  position: 'absolute',
                  bottom: 'calc(100% + 5px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: '#2C2216',
                  border: '1px solid #4A3828',
                  borderRadius: '6px',
                  padding: '6px 10px',
                  zIndex: 100,
                  pointerEvents: 'none',
                  minWidth: 'max-content',
                }}>
                  {todoDotTitles!.slice(0, 3).map((t, idx) => (
                    <p key={idx} style={{
                      fontFamily: 'DM Sans, sans-serif', fontSize: '0.6875rem',
                      color: '#C8B89A', lineHeight: 1.4, whiteSpace: 'nowrap',
                      marginBottom: idx < todoDotTitles!.length - 1 ? '2px' : 0,
                    }}>
                      {t}
                    </p>
                  ))}
                  {todoDotTitles!.length > 3 && (
                    <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', color: '#6B5540', marginTop: '2px' }}>
                      +{todoDotTitles!.length - 3} more
                    </p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {selectedDate && (
        <DayModal
          date={selectedDate}
          onClose={() => { setSelectedDate(null); setDemoEntries(null); setClickPos(null) }}
          demoEntries={demoEntries ?? undefined}
          clickPos={clickPos ?? undefined}
        />
      )}

      <style>{`
        .cal-today:hover {
          transform: scale(1.12) !important;
          box-shadow: 0 0 8px rgba(200,184,154,0.2) !important;
        }
        .cal-past:hover {
          opacity: 0.75 !important;
          transform: scale(1.07) !important;
        }
      `}</style>
    </div>
  )
}

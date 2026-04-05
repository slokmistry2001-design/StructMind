'use client'

import { useEffect, useState } from 'react'
import DayModal from './DayModal'

interface CalendarDay {
  date: string
  count: number
}

function countColor(count: number): string {
  if (count === 0) return 'transparent'
  if (count <= 2) return '#6B3A2A'
  if (count <= 4) return '#7A5C2A'
  if (count <= 6) return '#5C7A3A'
  return '#3D6B2A'
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export default function ActivityCalendar() {
  const [days, setDays] = useState<CalendarDay[]>([])
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  // Compute grid bounds
  const today = new Date()
  today.setHours(12, 0, 0, 0)

  // gridEnd = next Sunday >= today (or today if already Sunday; JS getDay(): 0=Sun)
  const dayOfWeek = today.getDay() // 0=Sun, 1=Mon...
  const daysUntilSun = dayOfWeek === 0 ? 0 : 7 - dayOfWeek
  const gridEnd = new Date(today)
  gridEnd.setDate(today.getDate() + daysUntilSun)

  // gridStart = 27 days before gridEnd = Monday
  const gridStart = new Date(gridEnd)
  gridStart.setDate(gridEnd.getDate() - 27)

  const todayStr    = today.toISOString().slice(0, 10)
  const gridEndStr  = gridEnd.toISOString().slice(0, 10)
  const gridStartStr = gridStart.toISOString().slice(0, 10)

  // Month label from the majority month (use gridEnd month)
  const monthLabel = gridEnd.toLocaleDateString('en-US', {
    month: 'long', year: 'numeric',
  }).toUpperCase()

  useEffect(() => {
    fetch(`/api/dashboard/calendar?start=${gridStartStr}&end=${gridEndStr}`)
      .then(r => r.json())
      .then(d => setDays(Array.isArray(d) ? d : []))
      .catch(() => {})
  }, [gridStartStr, gridEndStr])

  const countMap: Record<string, number> = {}
  days.forEach(d => { countMap[d.date] = d.count })

  // Build 28 cells
  const cells: string[] = []
  const cur = new Date(gridStart)
  for (let i = 0; i < 28; i++) {
    cells.push(cur.toISOString().slice(0, 10))
    cur.setDate(cur.getDate() + 1)
  }

  return (
    <div style={{ flexShrink: 0 }}>
      {/* Month label */}
      <p style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: '0.625rem',
        color: '#6B5540',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        marginBottom: '6px',
        textAlign: 'right',
      }}>
        {monthLabel}
      </p>

      {/* Day-of-week labels */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 26px)',
        gap: '4px',
        marginBottom: '4px',
      }}>
        {DAY_LABELS.map((l, i) => (
          <div key={i} style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.5625rem',
            color: '#55545A',
            textAlign: 'center',
            lineHeight: '26px',
          }}>
            {l}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 26px)',
        gap: '4px',
      }}>
        {cells.map(dateStr => {
          const isFuture = dateStr > todayStr
          const isToday  = dateStr === todayStr
          const count    = countMap[dateStr] ?? 0
          const bg       = isFuture ? 'transparent' : countColor(count)
          const border   = isFuture
            ? '1px solid #2C2010'
            : isToday
              ? '2px solid #C8B89A'
              : count === 0
                ? '1px solid #3D2E1E'
                : 'none'

          return (
            <div
              key={dateStr}
              onClick={isFuture ? undefined : () => setSelectedDate(dateStr)}
              title={isFuture ? undefined : dateStr}
              className={isToday ? 'cal-today' : isFuture ? undefined : 'cal-past'}
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                background: bg,
                border,
                cursor: isFuture ? 'default' : 'pointer',
                transition: 'all 0.15s ease',
              }}
            />
          )
        })}
      </div>

      {selectedDate && (
        <DayModal date={selectedDate} onClose={() => setSelectedDate(null)} />
      )}

      <style>{`
        .cal-today {
          transition: transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s ease !important;
        }
        .cal-today:hover {
          transform: scale(1.15);
          box-shadow: 0 0 8px rgba(200,184,154,0.25);
        }
        .cal-past:hover {
          opacity: 0.85;
          transform: scale(1.08);
        }
      `}</style>
    </div>
  )
}

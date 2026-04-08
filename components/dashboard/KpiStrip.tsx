'use client'

import { useEffect, useRef, useState } from 'react'

// ── Types ─────────────────────────────────────────────────────────────────────

interface KpiData {
  streak: { current: number; longest: number }
  brainDumps: { allTime: number; thisWeek: number }
  weekly: { thisWeek: number; lastWeek: number; delta: number }
  tasks: { completed: number; total: number; pct: number }
  consistency: { score: number; daysActive: number }
  money: { thisMonth: number; lastMonth: number }
  dailyActivity: number[]
}

// ── Mini charts ───────────────────────────────────────────────────────────────

/** 7-bar sparkline — filled rect if count > 0 */
function BarSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1)
  const W = 84, H = 36, gap = 2
  const barW = (W - gap * 6) / 7
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
      {data.map((v, i) => {
        const barH = v > 0 ? Math.max(4, Math.round((v / max) * H)) : 4
        const x = i * (barW + gap)
        const y = H - barH
        return (
          <rect
            key={i}
            x={x} y={y} width={barW} height={barH}
            rx="1.5"
            fill={v > 0 ? color : 'rgba(200,184,154,0.08)'}
            fillOpacity={v > 0 ? 0.8 : 1}
          />
        )
      })}
    </svg>
  )
}

/** 7-point line sparkline */
function LineSparkline({ data, color }: { data: number[]; color: string }) {
  const W = 84, H = 36
  const max = Math.max(...data, 1)
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W
    const y = H - Math.max(3, Math.round((v / max) * (H - 4)))
    return `${x},${y}`
  })
  const areaBottom = `${W},${H} 0,${H}`
  const polyPoints = pts.join(' ')
  const areaPoints = `${polyPoints} ${areaBottom}`
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
      <polygon points={areaPoints} fill={color} fillOpacity={0.15} />
      <polyline points={polyPoints} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * W
        const y = H - Math.max(3, Math.round((v / max) * (H - 4)))
        return <circle key={i} cx={x} cy={y} r={v > 0 ? 2 : 1.5} fill={color} fillOpacity={v > 0 ? 1 : 0.3} />
      })}
    </svg>
  )
}

/** Radial ring — progress 0–1 */
function RadialRing({ progress, color }: { progress: number; color: string }) {
  const R = 14, cx = 18, cy = 18, strokeW = 3
  const circumference = 2 * Math.PI * R
  const offset = circumference * (1 - Math.min(progress, 1))
  return (
    <svg width={36} height={36} viewBox="0 0 36 36" style={{ display: 'block' }}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(200,184,154,0.08)" strokeWidth={strokeW} />
      <circle
        cx={cx} cy={cy} r={R} fill="none"
        stroke={color} strokeWidth={strokeW}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
    </svg>
  )
}

/** Semicircle gauge — score 0–100 */
function SemiGauge({ score, color }: { score: number; color: string }) {
  const R = 22, cx = 28, cy = 28, strokeW = 4
  // Semicircle arc: from 180° to 0° (left to right along top)
  const arcLen = Math.PI * R
  const filled = (Math.min(score, 100) / 100) * arcLen
  const gap = arcLen - filled
  return (
    <svg width={56} height={32} viewBox="0 0 56 32" style={{ display: 'block' }}>
      {/* Track */}
      <path
        d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
        fill="none" stroke="rgba(200,184,154,0.08)" strokeWidth={strokeW} strokeLinecap="round"
      />
      {/* Fill */}
      <path
        d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
        fill="none" stroke={color} strokeWidth={strokeW} strokeLinecap="round"
        strokeDasharray={`${filled} ${gap + 1}`}
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
    </svg>
  )
}

/** Two-bar comparison (this month vs last month) */
function CompareBar({ thisMonth, lastMonth, color }: { thisMonth: number; lastMonth: number; color: string }) {
  const max = Math.max(thisMonth, lastMonth, 1)
  const W = 84, H = 36
  const barW = 28
  const thisH = Math.max(4, Math.round((thisMonth / max) * (H - 6)))
  const lastH = Math.max(4, Math.round((lastMonth / max) * (H - 6)))
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
      <rect x={12} y={H - lastH} width={barW} height={lastH} rx="2" fill={color} fillOpacity={0.25} />
      <rect x={44} y={H - thisH} width={barW} height={thisH} rx="2" fill={color} fillOpacity={0.8} />
      <text x={26} y={H - lastH - 4} textAnchor="middle" fontSize="7" fill="rgba(200,184,154,0.4)" fontFamily="DM Mono, monospace">LAST</text>
      <text x={58} y={H - thisH - 4} textAnchor="middle" fontSize="7" fill="rgba(200,184,154,0.7)" fontFamily="DM Mono, monospace">NOW</text>
    </svg>
  )
}

/** Horizontal progress bar */
function HorizBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div style={{ width: '100%' }}>
      <div style={{
        height: '5px', borderRadius: '3px',
        background: 'rgba(200,184,154,0.08)',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${Math.min(pct, 100)}%`,
          borderRadius: '3px',
          background: color,
          opacity: 0.8,
          transition: 'width 0.5s ease',
        }} />
      </div>
    </div>
  )
}

// ── Skeleton card ─────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div style={{
      flex: '0 0 var(--kpi-card-w)',
      scrollSnapAlign: 'start',
      background: 'var(--surface)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '10px',
      padding: '14px 16px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      minHeight: '130px',
    }}>
      <div style={{ height: '10px', width: '55%', borderRadius: '4px', background: 'var(--border-subtle)', opacity: 0.6 }} />
      <div style={{ height: '32px', width: '40%', borderRadius: '5px', background: 'var(--border-subtle)', opacity: 0.4, marginTop: '2px' }} />
      <div style={{ height: '8px', width: '70%', borderRadius: '4px', background: 'var(--border-subtle)', opacity: 0.3 }} />
      <div style={{ marginTop: 'auto', height: '36px', width: '100%', borderRadius: '4px', background: 'var(--border-subtle)', opacity: 0.2 }} />
    </div>
  )
}

// ── KPI card ──────────────────────────────────────────────────────────────────

function KpiStripCard({
  label, value, sub, accent, chart,
}: {
  label: string
  value: string
  sub: string
  accent: string
  chart: React.ReactNode
}) {
  return (
    <div
      className="kpi-strip-card"
      style={{
        flex: '0 0 var(--kpi-card-w)',
        scrollSnapAlign: 'start',
        background:
          'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),' +
          'linear-gradient(160deg,rgba(255,255,255,0.02) 0%,transparent 60%),' +
          'var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '10px',
        padding: '14px 16px 12px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--shadow-card)',
        transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease',
        cursor: 'default',
      }}
    >
      {/* Label */}
      <span style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: '0.5625rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-tertiary)',
        marginBottom: '6px',
        flexShrink: 0,
      }}>
        {label}
      </span>

      {/* Big number */}
      <span style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: '2.25rem',
        fontWeight: 500,
        lineHeight: 1,
        color: accent,
        marginBottom: '4px',
        flexShrink: 0,
      }}>
        {value}
      </span>

      {/* Sub text */}
      <span style={{
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '0.6875rem',
        color: 'var(--text-secondary)',
        marginBottom: '10px',
        flexShrink: 0,
        lineHeight: 1.3,
      }}>
        {sub}
      </span>

      {/* Mini chart — pushed to bottom */}
      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'flex-end' }}>
        {chart}
      </div>
    </div>
  )
}

// ── Arrow button ──────────────────────────────────────────────────────────────

function ArrowBtn({ dir, onClick }: { dir: 'left' | 'right'; onClick: () => void }) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: '28px', height: '28px', borderRadius: '50%',
        background: hov ? 'rgba(156,74,50,0.15)' : 'var(--surface-elevated)',
        border: `1px solid ${hov ? 'rgba(156,74,50,0.4)' : 'var(--border-subtle)'}`,
        boxShadow: hov ? '0 0 12px rgba(156,74,50,0.25)' : 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', color: 'var(--text-secondary)',
        transition: 'all 0.15s ease',
        flexShrink: 0,
        padding: 0,
      }}
      aria-label={dir === 'left' ? 'Scroll left' : 'Scroll right'}
    >
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        {dir === 'left'
          ? <polyline points="6,2 3,5 6,8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          : <polyline points="4,2 7,5 4,8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        }
      </svg>
    </button>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function KpiStrip() {
  const [data, setData] = useState<KpiData | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/dashboard/kpi')
      .then(r => r.json())
      .then(setData)
      .catch(() => {}) // fail silently — skeletons stay
  }, [])

  function scroll(dir: 'left' | 'right') {
    const el = scrollRef.current
    if (!el) return
    const cardW = el.querySelector('[style*="flex: 0 0"]') as HTMLElement | null
    const step = cardW ? cardW.offsetWidth + 12 : 220
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' })
  }

  const loading = data === null
  const act = data?.dailyActivity ?? [0, 0, 0, 0, 0, 0, 0]

  return (
    <div style={{ position: 'relative', marginBottom: '24px' }}>

      {/* Arrow buttons — desktop only */}
      <div className="kpi-arrows" style={{
        position: 'absolute', top: '50%', transform: 'translateY(-50%)',
        left: '-16px', right: '-16px',
        display: 'flex', justifyContent: 'space-between',
        pointerEvents: 'none', zIndex: 2,
      }}>
        <div style={{ pointerEvents: 'auto' }}>
          <ArrowBtn dir="left" onClick={() => scroll('left')} />
        </div>
        <div style={{ pointerEvents: 'auto' }}>
          <ArrowBtn dir="right" onClick={() => scroll('right')} />
        </div>
      </div>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="kpi-strip-scroll"
        style={{
          display: 'flex',
          gap: '12px',
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          paddingBottom: '4px',
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        } as React.CSSProperties}
      >
        {loading ? (
          [0,1,2,3,4,5].map(i => <SkeletonCard key={i} />)
        ) : (
          <>
            {/* Card 1 — Streak */}
            <KpiStripCard
              label="Streak"
              value={`${data.streak.current}`}
              sub={`↑ ${data.streak.current} day${data.streak.current !== 1 ? 's' : ''} active · best ${data.streak.longest}`}
              accent="var(--accent-amber)"
              chart={<BarSparkline data={act} color="var(--accent-amber)" />}
            />

            {/* Card 2 — This Week */}
            <KpiStripCard
              label="This Week"
              value={`${data.weekly.thisWeek}`}
              sub={
                data.weekly.lastWeek === 0
                  ? 'no data last week'
                  : data.weekly.delta >= 0
                    ? `↑ ${data.weekly.delta} more than last week`
                    : `↓ ${Math.abs(data.weekly.delta)} fewer than last week`
              }
              accent="var(--accent-teal)"
              chart={<LineSparkline data={act} color="var(--accent-teal)" />}
            />

            {/* Card 3 — Brain Dumps */}
            <KpiStripCard
              label="Brain Dumps"
              value={`${data.brainDumps.allTime}`}
              sub={`${data.brainDumps.thisWeek} this week`}
              accent="var(--accent-coral)"
              chart={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RadialRing progress={data.brainDumps.thisWeek / 7} color="var(--accent-coral)" />
                  <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', color: 'var(--text-tertiary)', letterSpacing: '0.06em' }}>
                    {data.brainDumps.thisWeek}/7 goal
                  </span>
                </div>
              }
            />

            {/* Card 4 — Tasks */}
            <KpiStripCard
              label="Tasks"
              value={`${data.tasks.completed}`}
              sub={`${data.tasks.completed} of ${data.tasks.total} total · ${data.tasks.pct}% done`}
              accent="var(--accent-grass)"
              chart={
                <div style={{ width: '100%' }}>
                  <HorizBar pct={data.tasks.pct} color="var(--accent-grass)" />
                </div>
              }
            />

            {/* Card 5 — Consistency */}
            <KpiStripCard
              label="Consistency"
              value={`${data.consistency.score}`}
              sub={`Based on last 30 days · ${data.consistency.daysActive} active`}
              accent="var(--accent-cyan)"
              chart={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <SemiGauge score={data.consistency.score} color="var(--accent-cyan)" />
                  <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', color: 'var(--text-tertiary)', letterSpacing: '0.06em' }}>
                    / 100
                  </span>
                </div>
              }
            />

            {/* Card 6 — Money */}
            <KpiStripCard
              label="Money This Month"
              value={`$${data.money.thisMonth.toFixed(0)}`}
              sub={
                data.money.lastMonth === 0
                  ? 'no data last month'
                  : data.money.thisMonth <= data.money.lastMonth
                    ? `↓ $${(data.money.lastMonth - data.money.thisMonth).toFixed(0)} vs last month`
                    : `↑ $${(data.money.thisMonth - data.money.lastMonth).toFixed(0)} vs last month`
              }
              accent="var(--accent-amber)"
              chart={<CompareBar thisMonth={data.money.thisMonth} lastMonth={data.money.lastMonth} color="var(--accent-amber)" />}
            />
          </>
        )}
      </div>

      <style>{`
        :root { --kpi-card-w: calc(25% - 9px); }
        .kpi-strip-scroll::-webkit-scrollbar { display: none; }
        .kpi-strip-card:hover {
          transform: translateY(-2px) scale(1.015);
          box-shadow: 0 8px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06);
        }
        @media (max-width: 899px) {
          :root { --kpi-card-w: calc(50% - 6px); }
          .kpi-arrows { display: none !important; }
        }
      `}</style>
    </div>
  )
}

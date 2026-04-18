'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { itemVariants } from '@/lib/motion'

// ── Types ─────────────────────────────────────────────────────────────────────

interface KpiData {
  streak: { current: number; longest: number }
  brainDumps: { allTime: number; thisWeek: number; avgPerWeek: number; lastDaysAgo: number }
  weekly: { thisWeek: number; lastWeek: number; delta: number }
  tasks: { completed: number; completedThisWeek: number; total: number; pct: number; overdue: number }
  consistency: { score: number; daysActive: number; daysThisMonth: number }
  money: { thisMonth: number; lastMonth: number; transactions: number; topCategory: string | null }
  dailyActivity: number[]
  dailyActivityDots: boolean[]
  todayEntryCount: number
}

// ── Mini charts ───────────────────────────────────────────────────────────────

const H = 28 // shared chart height

function BarSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1)
  const W = 84, gap = 2
  const barW = (W - gap * 6) / 7
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
      {data.map((v, i) => {
        const barH = v > 0 ? Math.max(3, Math.round((v / max) * H)) : 3
        const x = i * (barW + gap)
        const y = H - barH
        return (
          <rect key={i} x={x} y={y} width={barW} height={barH} rx="1.5"
            fill={v > 0 ? color : 'rgba(200,184,154,0.08)'}
            fillOpacity={v > 0 ? 0.8 : 1}
          />
        )
      })}
    </svg>
  )
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function LineSparkline({ data, color }: { data: number[]; color: string }) {
  const W = 84
  const max = Math.max(...data, 1)
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W
    const y = H - Math.max(3, Math.round((v / max) * (H - 4)))
    return `${x},${y}`
  })
  const areaPoints = `${pts.join(' ')} ${W},${H} 0,${H}`
  const barW = (W - 2 * 6) / 7
  return (
    <div>
      {/* Day labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', paddingRight: '0px' }}>
        {DAY_LABELS.map((l, i) => (
          <span key={i} style={{
            fontFamily: 'DM Mono, monospace', fontSize: '6px',
            color: 'var(--text-tertiary)', lineHeight: 1,
            width: `${barW + 2}px`, textAlign: 'center',
          }}>{l}</span>
        ))}
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        <polygon points={areaPoints} fill={color} fillOpacity={0.15} />
        <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((v, i) => {
          const x = (i / (data.length - 1)) * W
          const y = H - Math.max(3, Math.round((v / max) * (H - 4)))
          return <circle key={i} cx={x} cy={y} r={v > 0 ? 1.8 : 1.4} fill={color} fillOpacity={v > 0 ? 1 : 0.3} />
        })}
      </svg>
    </div>
  )
}

function RadialRing({ progress, color }: { progress: number; color: string }) {
  const R = 11, cx = 14, cy = 14, strokeW = 2.5
  const circumference = 2 * Math.PI * R
  const offset = circumference * (1 - Math.min(progress, 1))
  return (
    <svg width={28} height={28} viewBox="0 0 28 28" style={{ display: 'block' }}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(200,184,154,0.08)" strokeWidth={strokeW} />
      <circle cx={cx} cy={cy} r={R} fill="none"
        stroke={color} strokeWidth={strokeW}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
    </svg>
  )
}

function SemiGauge({ score, color }: { score: number; color: string }) {
  const R = 18, cx = 22, cy = 22, strokeW = 3.5
  const arcLen = Math.PI * R
  const filled = (Math.min(score, 100) / 100) * arcLen
  const gap = arcLen - filled
  return (
    <svg width={44} height={24} viewBox="0 0 44 24" style={{ display: 'block' }}>
      <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
        fill="none" stroke="rgba(200,184,154,0.08)" strokeWidth={strokeW} strokeLinecap="round" />
      <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
        fill="none" stroke={color} strokeWidth={strokeW} strokeLinecap="round"
        strokeDasharray={`${filled} ${gap + 1}`}
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
    </svg>
  )
}

function CompareBar({ thisMonth, lastMonth, color }: { thisMonth: number; lastMonth: number; color: string }) {
  const max = Math.max(thisMonth, lastMonth, 1)
  const W = 72, BH = 20
  const barW = 22
  const thisH = Math.max(3, Math.round((thisMonth / max) * BH))
  const lastH = Math.max(3, Math.round((lastMonth / max) * BH))
  const totalH = BH + 10 // room for labels
  const fmt = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toFixed(0)}`
  return (
    <svg width={W} height={totalH} viewBox={`0 0 ${W} ${totalH}`} style={{ display: 'block' }}>
      <rect x={6}  y={totalH - lastH} width={barW} height={lastH} rx="2" fill={color} fillOpacity={0.25} />
      <rect x={36} y={totalH - thisH} width={barW} height={thisH} rx="2" fill={color} fillOpacity={0.8} />
      <text x={17}  y={totalH - lastH - 3} textAnchor="middle" fontSize="6.5" fill="rgba(200,184,154,0.4)" fontFamily="DM Mono, monospace">{fmt(lastMonth)}</text>
      <text x={47} y={totalH - thisH - 3} textAnchor="middle" fontSize="6.5" fill="rgba(200,184,154,0.75)" fontFamily="DM Mono, monospace">{fmt(thisMonth)}</text>
    </svg>
  )
}

function HorizBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div style={{ width: '100%', position: 'relative' }}>
      <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(200,184,154,0.08)', position: 'relative' }}>
        <div style={{
          height: '100%', width: `${Math.min(pct, 100)}%`,
          borderRadius: '2px', background: color, opacity: 0.8,
          transition: 'width 0.5s ease',
        }} />
        {/* Tick at 50% */}
        <div style={{ position: 'absolute', left: '50%', top: '-2px', width: '1px', height: '8px', background: 'rgba(200,184,154,0.15)' }} />
        {/* Tick at 100% */}
        <div style={{ position: 'absolute', right: '0', top: '-2px', width: '1px', height: '8px', background: 'rgba(200,184,154,0.15)' }} />
      </div>
    </div>
  )
}

/** 7-dot Mon–Sun activity row */
function DotRow({ dots, color }: { dots: boolean[]; color: string }) {
  return (
    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
      {dots.map((active, i) => (
        <div key={i} style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: active ? color : 'transparent',
          border: `1.5px solid ${active ? color : 'var(--border-emphasis)'}`,
          opacity: active ? 0.85 : 0.4,
          flexShrink: 0,
        }} />
      ))}
    </div>
  )
}

// ── Count-up ──────────────────────────────────────────────────────────────────

function CountUp({ to, prefix = '' }: { to: number; prefix?: string }) {
  const mv = useMotionValue(0)
  const sv = useSpring(mv, { stiffness: 300, damping: 20 })
  const display = useTransform(sv, v => `${prefix}${Math.round(v)}`)
  useEffect(() => { mv.set(to) }, [to, mv])
  return <motion.span>{display}</motion.span>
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
      padding: '10px 12px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      height: '148px',
      overflow: 'hidden',
    }}>
      <div style={{ height: '8px', width: '45%', borderRadius: '3px', background: 'var(--border-subtle)', opacity: 0.6 }} />
      <div style={{ height: '26px', width: '35%', borderRadius: '4px', background: 'var(--border-subtle)', opacity: 0.4 }} />
      <div style={{ height: '7px', width: '65%', borderRadius: '3px', background: 'var(--border-subtle)', opacity: 0.3 }} />
      <div style={{ marginTop: 'auto', height: '20px', width: '100%', borderRadius: '3px', background: 'var(--border-subtle)', opacity: 0.2 }} />
    </div>
  )
}

// ── KPI card ──────────────────────────────────────────────────────────────────

function KpiStripCard({
  label, value, valueSuffix, accent, secondary, extra, chart,
}: {
  label: string
  value: React.ReactNode
  valueSuffix?: React.ReactNode   // e.g. letter grade beside number
  accent: string
  secondary: React.ReactNode
  extra?: React.ReactNode         // optional third info line
  chart: React.ReactNode
}) {
  return (
    <motion.div
      className="kpi-strip-card"
      variants={itemVariants}
      style={{
        flex: '0 0 var(--kpi-card-w)',
        minWidth: '220px',
        scrollSnapAlign: 'start',
        background:
          'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),' +
          'linear-gradient(160deg,rgba(255,255,255,0.02) 0%,transparent 60%),' +
          'var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '10px',
        padding: '10px 12px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        height: '148px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-card)',
        transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease',
        cursor: 'default',
      }}
    >
      {/* Label */}
      <span style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: '0.5rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-tertiary)',
        marginBottom: '3px',
        flexShrink: 0,
      }}>
        {label}
      </span>

      {/* Main number row */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px', marginBottom: '3px', flexShrink: 0 }}>
        <span style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: '2rem',
          fontWeight: 500,
          lineHeight: 1,
          color: accent,
        }}>
          {value}
        </span>
        {valueSuffix}
      </div>

      {/* Secondary info row */}
      <div style={{ marginBottom: extra ? '2px' : '4px', flexShrink: 0 }}>
        {secondary}
      </div>

      {/* Optional extra line */}
      {extra && (
        <div style={{ marginBottom: '4px', flexShrink: 0 }}>
          {extra}
        </div>
      )}

      {/* Mini chart — pushed to bottom */}
      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'flex-end', minWidth: 0, overflow: 'hidden' }}>
        {chart}
      </div>
    </motion.div>
  )
}

// ── Shared text styles ────────────────────────────────────────────────────────

const chipStyle: React.CSSProperties = {
  fontFamily: 'DM Mono, monospace',
  fontSize: '0.5625rem',
  color: 'var(--text-secondary)',
  letterSpacing: '0.02em',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  display: 'block',
}

const extraStyle: React.CSSProperties = {
  fontFamily: 'DM Mono, monospace',
  fontSize: '0.5rem',
  color: 'var(--text-tertiary)',
  letterSpacing: '0.04em',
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
        flexShrink: 0, padding: 0,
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

// ── Helpers ───────────────────────────────────────────────────────────────────

function grade(score: number): string {
  if (score >= 90) return 'A'
  if (score >= 75) return 'B'
  if (score >= 60) return 'C'
  if (score >= 45) return 'D'
  return 'F'
}

// ── Main component ────────────────────────────────────────────────────────────

export default function KpiStrip() {
  const [data, setData] = useState<KpiData | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/dashboard/kpi')
      .then(r => r.json())
      .then(setData)
      .catch(() => {})
  }, [])

  function scroll(dir: 'left' | 'right') {
    const el = scrollRef.current
    if (!el) return
    const card = el.firstElementChild as HTMLElement | null
    const step = card ? card.offsetWidth + 12 : 220
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' })
  }

  const loading = data === null
  const act = data?.dailyActivity ?? [0, 0, 0, 0, 0, 0, 0]
  const dots = data?.dailyActivityDots ?? [false, false, false, false, false, false, false]

  return (
    <div style={{ position: 'relative', marginBottom: '24px' }}>

      {/* Arrow buttons — desktop only */}
      <div className="kpi-arrows" style={{
        position: 'absolute', top: '50%', transform: 'translateY(-50%)',
        left: '-16px', right: '-16px',
        display: 'flex', justifyContent: 'space-between',
        pointerEvents: 'none', zIndex: 2,
      }}>
        <div style={{ pointerEvents: 'auto' }}><ArrowBtn dir="left" onClick={() => scroll('left')} /></div>
        <div style={{ pointerEvents: 'auto' }}><ArrowBtn dir="right" onClick={() => scroll('right')} /></div>
      </div>

      {/* Scroll container */}
      <motion.div
        ref={scrollRef}
        className="kpi-strip-scroll"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
        initial="hidden"
        animate="visible"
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
            {/* ── Card 1 — Streak ──────────────────────────────────────────── */}
            <KpiStripCard
              label="Streak"
              value={<CountUp to={data.streak.current} />}
              accent="var(--accent-amber)"
              secondary={
                <span style={chipStyle}>
                  Best: {data.streak.longest}d · {data.consistency.daysThisMonth} days this month
                </span>
              }
              extra={<DotRow dots={dots} color="var(--accent-amber)" />}
              chart={<BarSparkline data={act} color="var(--accent-amber)" />}
            />

            {/* ── Card 2 — This Week ───────────────────────────────────────── */}
            <KpiStripCard
              label="This Week"
              value={<CountUp to={data.weekly.thisWeek} />}
              accent="var(--accent-teal)"
              secondary={
                <span style={chipStyle}>
                  <span style={{
                    color: data.weekly.delta >= 0 ? 'var(--accent-grass)' : 'var(--accent-coral)',
                  }}>
                    {data.weekly.delta >= 0 ? '↑' : '↓'} {Math.abs(data.weekly.delta)} vs last week
                  </span>
                  {' · '}
                  <span>{data.todayEntryCount} today</span>
                </span>
              }
              chart={<LineSparkline data={act} color="var(--accent-teal)" />}
            />

            {/* ── Card 3 — Brain Dumps ─────────────────────────────────────── */}
            <KpiStripCard
              label="Brain Dumps"
              value={<CountUp to={data.brainDumps.allTime} />}
              accent="var(--accent-coral)"
              secondary={
                <span style={chipStyle}>
                  {data.brainDumps.thisWeek} this week · avg {data.brainDumps.avgPerWeek}/wk
                </span>
              }
              extra={
                data.brainDumps.lastDaysAgo >= 0 ? (
                  <span style={extraStyle}>
                    Last: {data.brainDumps.lastDaysAgo === 0 ? 'today' : `${data.brainDumps.lastDaysAgo}d ago`}
                  </span>
                ) : undefined
              }
              chart={
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <RadialRing progress={data.brainDumps.thisWeek / 7} color="var(--accent-coral)" />
                  <span style={{ ...extraStyle, letterSpacing: '0.06em' }}>
                    {data.brainDumps.thisWeek}/7 goal
                  </span>
                </div>
              }
            />

            {/* ── Card 4 — Tasks ───────────────────────────────────────────── */}
            <KpiStripCard
              label="Tasks"
              value={<CountUp to={data.tasks.completedThisWeek} />}
              accent="var(--accent-grass)"
              secondary={
                <span style={chipStyle}>
                  {data.tasks.completed} of {data.tasks.total} total · {data.tasks.pct}% done
                </span>
              }
              extra={
                data.tasks.overdue > 0 ? (
                  <span style={{ ...extraStyle, color: 'var(--accent-coral)' }}>
                    {data.tasks.overdue} overdue
                  </span>
                ) : (
                  <span style={{ ...extraStyle, color: 'var(--accent-grass)' }}>
                    All caught up
                  </span>
                )
              }
              chart={
                <div style={{ width: '100%' }}>
                  <HorizBar pct={data.tasks.pct} color="var(--accent-grass)" />
                </div>
              }
            />

            {/* ── Card 5 — Consistency ─────────────────────────────────────── */}
            <KpiStripCard
              label="Consistency"
              value={<CountUp to={data.consistency.score} />}
              valueSuffix={
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '1.125rem',
                  color: 'var(--accent-cyan)',
                  lineHeight: 1,
                  opacity: 0.75,
                }}>
                  {grade(data.consistency.score)}
                </span>
              }
              accent="var(--accent-cyan)"
              secondary={
                <span style={chipStyle}>
                  {data.consistency.daysActive} days logged · last 30 days
                </span>
              }
              extra={
                <span style={extraStyle}>
                  {data.streak.current} day logging streak
                </span>
              }
              chart={
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <SemiGauge score={data.consistency.score} color="var(--accent-cyan)" />
                  <span style={{ ...extraStyle, letterSpacing: '0.06em' }}>/ 100</span>
                </div>
              }
            />

            {/* ── Card 6 — Money ───────────────────────────────────────────── */}
            <KpiStripCard
              label="Money This Month"
              value={<CountUp to={data.money.thisMonth} prefix="$" />}
              accent="var(--accent-amber)"
              secondary={
                <span style={chipStyle}>
                  {data.money.transactions} transactions · vs ${data.money.lastMonth.toFixed(0)} last mo
                </span>
              }
              extra={
                data.money.topCategory ? (
                  <span style={extraStyle}>
                    Top: {data.money.topCategory}
                  </span>
                ) : undefined
              }
              chart={
                <CompareBar
                  thisMonth={data.money.thisMonth}
                  lastMonth={data.money.lastMonth}
                  color="var(--accent-amber)"
                />
              }
            />
          </>
        )}
      </motion.div>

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

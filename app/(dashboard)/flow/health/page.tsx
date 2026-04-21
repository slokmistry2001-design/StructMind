import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getHealthStats, getWorkoutEntries } from '@/lib/supabase/health'
import KpiCard from '@/components/dashboard/KpiCard'
import { IconHealth, IconChevronLeft } from '@/components/ui/Icons'
import FlowSwitcherStrip from '@/components/ui/FlowSwitcherStrip'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatVolume(lbs: number): string {
  if (lbs >= 1_000_000) return `${(lbs / 1_000_000).toFixed(1)}M`
  if (lbs >= 1_000) return `${(lbs / 1_000).toFixed(1)}k`
  return lbs.toLocaleString()
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
}

function formatRelative(dateStr: string): string {
  const diffDays = Math.floor(
    (Date.now() - new Date(dateStr + 'T00:00:00').getTime()) / 86_400_000,
  )
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  return `${diffDays}d ago`
}

function formatExercise(e: {
  exercise_name: string
  weight: number | null
  reps: number | null
  sets: number | null
}): string {
  const parts: string[] = []
  if (e.weight) parts.push(`${e.weight} lbs`)
  if (e.reps)   parts.push(`${e.reps} reps`)
  if (e.sets)   parts.push(`${e.sets} sets`)
  return parts.join(' × ')
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function HealthPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const [stats, entries] = await Promise.all([
    getHealthStats(uid),
    getWorkoutEntries(uid),
  ])

  const accent = 'var(--accent-teal)'
  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long' })

  return (
    <div style={{ maxWidth: '1100px' }}>

      <FlowSwitcherStrip />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <Link
          href="/flow"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            minHeight: '44px',
            padding: '0 8px',
            marginLeft: '-8px',
            marginBottom: '8px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            textDecoration: 'none',
            borderRadius: '8px',
            transition: 'color 0.15s ease',
          }}
        >
          <IconChevronLeft size={16} color="currentColor" />
          Flows
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            background: 'rgba(61,158,140,0.1)',
            border: '1px solid rgba(61,158,140,0.22)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <IconHealth size={20} color={accent} />
          </div>
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
              fontWeight: 500,
              color: 'var(--text-primary)',
              marginBottom: '3px',
            }}>
              Health Flow
            </h1>
            <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
              Gym, workouts, sleep, body stats
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div
        className="health-kpi-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }}
      >
        <KpiCard
          label="Total Sessions"
          value={`${stats.totalSessions}`}
          accent="var(--accent-teal)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>all time</span>}
        />
        <KpiCard
          label="This Month"
          value={`${stats.thisMonthSessions}`}
          accent="var(--accent-cyan)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>{currentMonth}</span>}
        />
        <KpiCard
          label="Volume Lifted"
          value={formatVolume(stats.totalVolumeLbs)}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>lbs · all time</span>}
        />
        <KpiCard
          label="Avg / Week"
          value={`${stats.avgPerWeek}`}
          accent="var(--accent-coral)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>sessions</span>}
        />
      </div>

      {/* ── Section label ───────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.625rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--text-tertiary)',
        }}>
          Recent Workouts
        </span>
        {entries.length > 0 && (
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.5625rem',
            color: 'var(--text-tertiary)',
            letterSpacing: '0.06em',
          }}>
            {entries.length} session{entries.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* ── Empty State ─────────────────────────────────────────────────────── */}
      {entries.length === 0 ? (
        <div className="card" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '180px',
          gap: '8px',
          textAlign: 'center',
        }}>
          <div style={{ opacity: 0.25, marginBottom: '4px' }}>
            <IconHealth size={28} color={accent} />
          </div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            No workouts logged yet
          </p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            Use Brain Dump to log gym sessions and exercises
          </p>
        </div>
      ) : (
        /* ── Workout Cards ────────────────────────────────────────────────── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {entries.map(entry => (
            <div key={entry.id} className="workout-card">

              {/* Card header row */}
              <div style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: entry.exercises.length > 0 ? '10px' : '0',
              }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                  <span style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.6875rem',
                    color: accent,
                    letterSpacing: '0.06em',
                    fontWeight: 500,
                  }}>
                    {formatDate(entry.date)}
                  </span>
                  <span style={{
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.5625rem',
                    color: 'var(--text-tertiary)',
                    letterSpacing: '0.04em',
                  }}>
                    {formatRelative(entry.date)}
                  </span>
                </div>
                <span style={{
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.8125rem',
                  color: 'var(--text-primary)',
                }}>
                  {entry.type ?? 'Workout'}
                </span>
              </div>

              {/* Exercise rows */}
              {entry.exercises.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {entry.exercises.map(ex => {
                    const detail = formatExercise(ex)
                    return (
                      <div key={ex.id} style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        padding: '5px 0',
                        borderTop: '1px solid var(--border-subtle)',
                      }}>
                        <span style={{
                          fontFamily: 'DM Sans, sans-serif',
                          fontSize: '0.8125rem',
                          color: 'var(--text-secondary)',
                        }}>
                          {ex.exercise_name}
                        </span>
                        {detail && (
                          <span style={{
                            fontFamily: 'DM Mono, monospace',
                            fontSize: '0.6875rem',
                            color: 'var(--text-tertiary)',
                            letterSpacing: '0.03em',
                          }}>
                            {detail}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`
        .workout-card {
          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.018) 3px, rgba(200,184,154,0.018) 4px
            ),
            linear-gradient(160deg, rgba(255,255,255,0.02) 0%, transparent 60%),
            var(--surface);
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 12px 14px;
          box-shadow: var(--shadow-card);
          transition: transform 0.2s var(--spring), border-color 0.15s ease;
        }
        .workout-card:hover {
          transform: translateY(-1px);
          border-color: rgba(61,158,140,0.3);
        }
        @media (max-width: 640px) {
          .health-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 374px) {
          .health-kpi-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

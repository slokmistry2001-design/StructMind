import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getWorkStats, getWorkLogs } from '@/lib/supabase/work'
import KpiCard from '@/components/dashboard/KpiCard'
import { IconChevronLeft } from '@/components/ui/Icons'
import FlowSwitcherStrip from '@/components/ui/FlowSwitcherStrip'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()
}

function formatRelative(dateStr: string): string {
  const diffDays = Math.floor(
    (Date.now() - new Date(dateStr + 'T00:00:00').getTime()) / 86_400_000,
  )
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  return `${diffDays}d ago`
}

function formatLastLogged(dateStr: string | null): string {
  if (!dateStr) return '—'
  const diffDays = Math.floor(
    (Date.now() - new Date(dateStr + 'T00:00:00').getTime()) / 86_400_000,
  )
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  return `${diffDays}d ago`
}

// ── Icon ─────────────────────────────────────────────────────────────────────

function IconWork({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2"/>
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
      <line x1="12" y1="12" x2="12" y2="16"/>
      <line x1="10" y1="14" x2="14" y2="14"/>
    </svg>
  )
}

// ── Wins Streak Bar ───────────────────────────────────────────────────────────

function WinsStreakBar({ streak }: { streak: number }) {
  const goal = 5
  const pct = Math.min(100, Math.round((streak / goal) * 100))
  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '5px',
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
          color: 'var(--text-tertiary)', letterSpacing: '0.09em', textTransform: 'uppercase',
        }}>
          Wins Streak
        </span>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          color: streak > 0 ? '#3A5F8A' : 'var(--text-tertiary)',
          letterSpacing: '0.04em',
        }}>
          {streak > 0 ? `${streak} day${streak !== 1 ? 's' : ''}` : 'Start a streak'}
        </span>
      </div>
      <div style={{ display: 'flex', gap: '3px' }}>
        {Array.from({ length: goal }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1, height: '5px', borderRadius: '3px',
              background: i < streak ? '#3A5F8A' : 'var(--border-subtle)',
              transition: 'background 0.2s ease',
            }}
          />
        ))}
        {streak > goal && (
          <div style={{
            flex: 1, height: '5px', borderRadius: '3px',
            background: 'var(--accent-amber)',
          }} />
        )}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function WorkPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const [stats, logs] = await Promise.all([
    getWorkStats(uid),
    getWorkLogs(uid),
  ])

  const accent = '#3A5F8A'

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
            width: '44px', height: '44px',
            background: 'rgba(58,95,138,0.1)',
            border: '1px solid rgba(58,95,138,0.22)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <IconWork size={20} color={accent} />
          </div>
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
              fontWeight: 500,
              color: 'var(--text-primary)',
              marginBottom: '3px',
            }}>
              Work Flow
            </h1>
            <p style={{
              fontFamily: 'DM Mono, monospace',
              color: 'var(--text-tertiary)',
              fontSize: '0.75rem',
              letterSpacing: '0.04em',
            }}>
              Logs · Wins · Blockers
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div
        className="work-kpi-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }}
      >
        <KpiCard
          label="Logs This Week"
          value={`${stats.logsThisWeek}`}
          accent={accent}
          sub={<span style={{ color: 'var(--text-tertiary)' }}>entries</span>}
        />
        <KpiCard
          label="Wins This Week"
          value={`${stats.winsThisWeek}`}
          accent="var(--accent-grass)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>logged wins</span>}
        />
        <KpiCard
          label="Open Blockers"
          value={`${stats.openBlockers}`}
          accent={stats.openBlockers > 0 ? 'var(--accent-coral)' : 'var(--accent-teal)'}
          sub={<span style={{ color: 'var(--text-tertiary)' }}>last 7 days</span>}
        />
        <KpiCard
          label="Last Logged"
          value={formatLastLogged(stats.lastLoggedDate)}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>
            {stats.lastLoggedDate
              ? new Date(stats.lastLoggedDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : 'never'}
          </span>}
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
          Work Log
        </span>
        {logs.length > 0 && (
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.5625rem',
            color: 'var(--text-tertiary)',
            letterSpacing: '0.06em',
          }}>
            {logs.length} entr{logs.length !== 1 ? 'ies' : 'y'}
          </span>
        )}
      </div>

      {/* ── Empty State ─────────────────────────────────────────────────────── */}
      {logs.length === 0 ? (
        <div className="card" style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          minHeight: '180px', gap: '8px', textAlign: 'center',
        }}>
          <div style={{ opacity: 0.25, marginBottom: '4px' }}>
            <IconWork size={28} color={accent} />
          </div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            No work logs yet
          </p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            Use Brain Dump — "today at work I finished X, blocked by Y"
          </p>
        </div>
      ) : (
        /* ── Log Cards ───────────────────────────────────────────────────── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {logs.map(log => {
            const hasWins     = !!log.wins?.trim()
            const hasBlockers = !!log.blockers?.trim()
            const hasNotes    = !!log.notes?.trim()
            return (
              <div key={log.id} className="work-log-card">

                {/* Date row */}
                <div style={{
                  display: 'flex', alignItems: 'baseline',
                  justifyContent: 'space-between', marginBottom: '12px',
                }}>
                  <span style={{
                    fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                    color: accent, letterSpacing: '0.06em', fontWeight: 500,
                  }}>
                    {formatDate(log.date)}
                  </span>
                  <span style={{
                    fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                    color: 'var(--text-tertiary)', letterSpacing: '0.04em',
                  }}>
                    {formatRelative(log.date)}
                  </span>
                </div>

                {/* Wins */}
                {hasWins && (
                  <div style={{ marginBottom: hasBlockers || hasNotes ? '10px' : '0' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px',
                    }}>
                      <div style={{
                        width: '3px', height: '12px', borderRadius: '2px',
                        background: 'var(--accent-grass)', flexShrink: 0,
                      }} />
                      <span style={{
                        fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
                        letterSpacing: '0.09em', textTransform: 'uppercase',
                        color: 'var(--accent-grass)',
                      }}>
                        Wins
                      </span>
                    </div>
                    <p style={{
                      fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                      color: 'var(--text-primary)', lineHeight: 1.5,
                      paddingLeft: '9px',
                    }}>
                      {log.wins}
                    </p>
                  </div>
                )}

                {/* Blockers */}
                {hasBlockers && (
                  <div style={{ marginBottom: hasNotes ? '10px' : '0' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px',
                    }}>
                      <div style={{
                        width: '3px', height: '12px', borderRadius: '2px',
                        background: 'var(--accent-coral)', flexShrink: 0,
                      }} />
                      <span style={{
                        fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
                        letterSpacing: '0.09em', textTransform: 'uppercase',
                        color: 'var(--accent-coral)',
                      }}>
                        Blockers
                      </span>
                    </div>
                    <p style={{
                      fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                      color: 'var(--text-secondary)', lineHeight: 1.5,
                      paddingLeft: '9px',
                    }}>
                      {log.blockers}
                    </p>
                  </div>
                )}

                {/* Notes */}
                {hasNotes && (
                  <div>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px',
                    }}>
                      <div style={{
                        width: '3px', height: '12px', borderRadius: '2px',
                        background: 'var(--border-emphasis)', flexShrink: 0,
                      }} />
                      <span style={{
                        fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
                        letterSpacing: '0.09em', textTransform: 'uppercase',
                        color: 'var(--text-tertiary)',
                      }}>
                        Notes
                      </span>
                    </div>
                    <p style={{
                      fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem',
                      color: 'var(--text-tertiary)', lineHeight: 1.5,
                      fontStyle: 'italic', paddingLeft: '9px',
                    }}>
                      {log.notes}
                    </p>
                  </div>
                )}

                {/* Wins streak bar */}
                <WinsStreakBar streak={stats.winsStreak} />
              </div>
            )
          })}
        </div>
      )}

      <style>{`
        .work-log-card {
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
          padding: 14px 16px;
          box-shadow: var(--shadow-card);
          transition: transform 0.2s var(--spring), border-color 0.15s ease;
        }
        .work-log-card:hover {
          transform: translateY(-1px);
          border-color: rgba(58,95,138,0.3);
        }
        @media (max-width: 640px) {
          .work-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 374px) {
          .work-kpi-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

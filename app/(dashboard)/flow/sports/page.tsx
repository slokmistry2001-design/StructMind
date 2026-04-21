import Link from 'next/link'
import FlowSwitcherStrip from '@/components/ui/FlowSwitcherStrip'
import { createClient } from '@/lib/supabase/server'
import { getSportsStats, getSportsSessions, getSportBreakdown } from '@/lib/supabase/sports'
import KpiCard from '@/components/dashboard/KpiCard'
import { IconChevronLeft } from '@/components/ui/Icons'

// ── Helpers ───────────────────────────────────────────────────────────────────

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

function formatDuration(mins: number | null): string | null {
  if (!mins) return null
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

// ── Icon ─────────────────────────────────────────────────────────────────────

function IconSports({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <path d="M4.93 4.93 19.07 19.07"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      <path d="M2 12h20"/>
    </svg>
  )
}

// ── Sport Breakdown Bar Chart ─────────────────────────────────────────────────

function BreakdownBar({
  type, count, max, accent,
}: {
  type: string; count: number; max: number; accent: string
}) {
  const pct = Math.max(4, Math.round((count / max) * 100))
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <span style={{
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '0.8125rem',
        color: 'var(--text-secondary)',
        width: '110px',
        flexShrink: 0,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {type}
      </span>
      <div style={{ flex: 1, height: '6px', borderRadius: '3px', background: 'var(--border-subtle)', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          borderRadius: '3px',
          background: accent,
          transition: 'width 0.3s ease',
        }} />
      </div>
      <span style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: '0.5625rem',
        color: 'var(--text-tertiary)',
        letterSpacing: '0.04em',
        width: '28px',
        textAlign: 'right',
        flexShrink: 0,
      }}>
        {count}
      </span>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function SportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const [stats, sessions, breakdown] = await Promise.all([
    getSportsStats(uid),
    getSportsSessions(uid),
    getSportBreakdown(uid),
  ])

  const accent = '#C4753A'
  const maxBreakdown = breakdown[0]?.count ?? 1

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
            background: 'rgba(196,117,58,0.1)',
            border: '1px solid rgba(196,117,58,0.22)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <IconSports size={20} color={accent} />
          </div>
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
              fontWeight: 500,
              color: 'var(--text-primary)',
              marginBottom: '3px',
            }}>
              Sports Flow
            </h1>
            <p style={{
              fontFamily: 'DM Mono, monospace',
              color: 'var(--text-tertiary)',
              fontSize: '0.75rem',
              letterSpacing: '0.04em',
            }}>
              Basketball · Cricket · Soccer · and more
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div
        className="sports-kpi-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }}
      >
        <KpiCard
          label="This Week"
          value={`${stats.sessionsThisWeek}`}
          accent={accent}
          sub={<span style={{ color: 'var(--text-tertiary)' }}>sessions</span>}
        />
        <KpiCard
          label="Most Played"
          value={stats.mostPlayedSport ?? '—'}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>top sport</span>}
        />
        <KpiCard
          label="Current Streak"
          value={`${stats.currentStreak}`}
          accent="var(--accent-coral)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>day{stats.currentStreak !== 1 ? 's' : ''}</span>}
        />
        <KpiCard
          label="Total Sessions"
          value={`${stats.totalSessions}`}
          accent="var(--accent-teal)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>all time</span>}
        />
      </div>

      {sessions.length === 0 ? (
        /* ── Empty State ──────────────────────────────────────────────────── */
        <div className="card" style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          minHeight: '180px', gap: '8px', textAlign: 'center',
        }}>
          <div style={{ opacity: 0.25, marginBottom: '4px' }}>
            <IconSports size={28} color={accent} />
          </div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            No sport sessions logged yet
          </p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            Use Brain Dump — "played basketball for 90 minutes" or "went for a run"
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '28px' }}>

          {/* ── Recent Sessions ─────────────────────────────────────────────── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.625rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--text-tertiary)',
              }}>
                Recent Sessions
              </span>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.5625rem',
                color: 'var(--text-tertiary)',
                letterSpacing: '0.06em',
              }}>
                {stats.totalSessions} session{stats.totalSessions !== 1 ? 's' : ''} total
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {sessions.map(s => {
                const dur = formatDuration(s.duration)
                return (
                  <div key={s.id} className="sports-session-card">
                    <div style={{
                      display: 'flex', alignItems: 'baseline',
                      justifyContent: 'space-between',
                      marginBottom: s.notes ? '8px' : '0',
                    }}>
                      {/* Left: date + relative */}
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                        <span style={{
                          fontFamily: 'DM Mono, monospace',
                          fontSize: '0.6875rem',
                          color: accent,
                          letterSpacing: '0.06em',
                          fontWeight: 500,
                        }}>
                          {formatDate(s.date)}
                        </span>
                        <span style={{
                          fontFamily: 'DM Mono, monospace',
                          fontSize: '0.5625rem',
                          color: 'var(--text-tertiary)',
                          letterSpacing: '0.04em',
                        }}>
                          {formatRelative(s.date)}
                        </span>
                      </div>

                      {/* Right: sport type + duration */}
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{
                          fontFamily: 'DM Sans, sans-serif',
                          fontSize: '0.875rem',
                          color: 'var(--text-primary)',
                          fontWeight: 500,
                        }}>
                          {s.type.charAt(0).toUpperCase() + s.type.slice(1)}
                        </span>
                        {dur && (
                          <span style={{
                            fontFamily: 'DM Mono, monospace',
                            fontSize: '0.5625rem',
                            color: 'var(--text-tertiary)',
                            letterSpacing: '0.04em',
                          }}>
                            {dur}
                          </span>
                        )}
                      </div>
                    </div>

                    {s.notes && (
                      <p style={{
                        fontFamily: 'DM Sans, sans-serif',
                        fontSize: '0.8125rem',
                        color: 'var(--text-tertiary)',
                        fontStyle: 'italic',
                        lineHeight: 1.45,
                      }}>
                        {s.notes}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── Sport Breakdown ─────────────────────────────────────────────── */}
          {breakdown.length > 1 && (
            <div>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.625rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--text-tertiary)',
                display: 'block',
                marginBottom: '12px',
              }}>
                Sport Breakdown
              </span>

              <div className="sports-breakdown-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {breakdown.map(b => (
                    <BreakdownBar
                      key={b.type}
                      type={b.type}
                      count={b.count}
                      max={maxBreakdown}
                      accent={accent}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <style>{`
        .sports-session-card {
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
        .sports-session-card:hover {
          transform: translateY(-1px);
          border-color: rgba(196,117,58,0.3);
        }
        .sports-breakdown-card {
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
          padding: 16px 18px;
          box-shadow: var(--shadow-card);
        }
        @media (max-width: 640px) {
          .sports-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 374px) {
          .sports-kpi-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

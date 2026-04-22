import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getMusicStats, getSongs, groupByArtist, getMoodBreakdown } from '@/lib/supabase/music'
import KpiCard from '@/components/dashboard/KpiCard'
import { IconMusic, IconChevronLeft } from '@/components/ui/Icons'
import FlowSwitcherStrip from '@/components/ui/FlowSwitcherStrip'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
}

function formatRelative(dateStr: string): string {
  const diffDays = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000)
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  return `${diffDays}d ago`
}

const TYPE_COLOR: Record<string, string> = {
  song:     'var(--accent-teal)',
  album:    'var(--accent-amber)',
  playlist: 'var(--accent-purple)',
  podcast:  'var(--accent-grass)',
}

const MOOD_COLOR: Record<string, string> = {
  happy:     'var(--accent-amber)',
  chill:     'var(--accent-teal)',
  hype:      'var(--accent-coral)',
  sad:       'var(--accent-purple)',
  focus:     'var(--accent-cyan)',
  romantic:  'var(--accent-grass)',
  angry:     'var(--accent-coral)',
  nostalgic: 'var(--accent-amber)',
}

function moodColor(mood: string | null): string {
  if (!mood) return 'var(--text-tertiary)'
  return MOOD_COLOR[mood.toLowerCase()] ?? 'var(--text-secondary)'
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function MusicPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const uid = user.id
  const [stats, allSongs] = await Promise.all([
    getMusicStats(uid),
    getSongs(uid),
  ])

  const byArtist = groupByArtist(allSongs)
  const moodBreakdown = getMoodBreakdown(allSongs)
  const accent = '#3D6B45'
  const maxMood = moodBreakdown[0]?.count ?? 1

  return (
    <div style={{ maxWidth: '1100px' }}>

      <FlowSwitcherStrip />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <Link
          href="/flow"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            minHeight: '44px', padding: '0 8px', marginLeft: '-8px', marginBottom: '8px',
            fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
            color: 'var(--text-secondary)', textDecoration: 'none',
            borderRadius: '8px', transition: 'color 0.15s ease',
          }}
        >
          <IconChevronLeft size={16} color="currentColor" />
          Flows
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px',
            background: `${accent}18`, border: `1px solid ${accent}30`,
            borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <IconMusic size={20} color={accent} />
          </div>
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
              fontWeight: 500, color: 'var(--text-primary)', marginBottom: '3px',
            }}>
              Music Flow
            </h1>
            <p style={{ fontFamily: 'DM Mono, monospace', color: 'var(--text-tertiary)', fontSize: '0.75rem', letterSpacing: '0.04em' }}>
              Songs · Albums · Playlists · by mood
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div
        className="music-kpi-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }}
      >
        <KpiCard
          label="This Week"
          value={`${stats.songsThisWeek}`}
          accent={accent}
          sub={<span style={{ color: 'var(--text-tertiary)' }}>logged</span>}
        />
        <KpiCard
          label="Artists"
          value={`${stats.uniqueArtists}`}
          accent="var(--accent-teal)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>unique</span>}
        />
        <KpiCard
          label="Top Mood"
          value={stats.topMood ?? '—'}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>most logged</span>}
        />
        <KpiCard
          label="Total"
          value={`${stats.totalSongs}`}
          accent="var(--accent-purple)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>all time</span>}
        />
      </div>

      {allSongs.length === 0 ? (
        /* ── Empty State ─────────────────────────────────────────────────── */
        <div className="card" style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          minHeight: '180px', gap: '8px', textAlign: 'center',
        }}>
          <div style={{ opacity: 0.25, marginBottom: '4px' }}>
            <IconMusic size={28} color={accent} />
          </div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            No music logged yet
          </p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            Use Brain Dump — "listening to Kendrick in a chill mood" or "album recs"
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>

          {/* ── Mood Breakdown ──────────────────────────────────────────────── */}
          {moodBreakdown.length > 0 && (
            <div className="card" style={{ padding: '20px' }}>
              <h2 style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                fontWeight: 500, color: 'var(--text-primary)', marginBottom: '16px',
              }}>
                Mood Breakdown
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {moodBreakdown.slice(0, 6).map(({ mood, count }) => (
                  <div key={mood} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                      color: moodColor(mood), textTransform: 'capitalize',
                      width: '80px', flexShrink: 0, letterSpacing: '0.04em',
                    }}>
                      {mood}
                    </span>
                    <div style={{
                      flex: 1, height: '6px', background: 'var(--border-subtle)', borderRadius: '3px', overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.round((count / maxMood) * 100)}%`,
                        background: moodColor(mood),
                        borderRadius: '3px',
                        transition: 'width 0.4s ease',
                      }} />
                    </div>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                      color: 'var(--text-tertiary)', width: '28px', textAlign: 'right', flexShrink: 0,
                    }}>
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── By Artist ───────────────────────────────────────────────────── */}
          <div>
            <h2 style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
              fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px',
            }}>
              By Artist
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {byArtist.map(({ artist, count, songs }) => (
                <div key={artist} className="card" style={{ padding: '16px' }}>
                  {/* Artist header */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginBottom: songs.length > 0 ? '12px' : 0,
                  }}>
                    <span style={{
                      fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
                      fontWeight: 500, color: 'var(--text-primary)',
                    }}>
                      {artist}
                    </span>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                      color: 'var(--text-tertiary)', letterSpacing: '0.04em',
                    }}>
                      {count} {count === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>

                  {/* Song list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {songs.map(song => (
                      <div key={song.id} style={{
                        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
                        gap: '12px', paddingTop: '8px',
                        borderTop: '1px solid var(--border-subtle)',
                      }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span style={{
                              fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                              color: 'var(--text-primary)',
                            }}>
                              {song.name}
                            </span>
                            {song.type && (
                              <span style={{
                                fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                                color: TYPE_COLOR[song.type.toLowerCase()] ?? 'var(--text-tertiary)',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: '4px', padding: '1px 5px',
                                letterSpacing: '0.04em', textTransform: 'uppercase',
                              }}>
                                {song.type}
                              </span>
                            )}
                            {song.mood && (
                              <span style={{
                                fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                                color: moodColor(song.mood),
                                background: 'rgba(255,255,255,0.03)',
                                borderRadius: '4px', padding: '1px 5px',
                                letterSpacing: '0.04em', textTransform: 'capitalize',
                              }}>
                                {song.mood}
                              </span>
                            )}
                          </div>
                          <div style={{
                            fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                            color: 'var(--text-tertiary)', marginTop: '3px',
                            letterSpacing: '0.04em',
                          }}>
                            {formatDate(song.created_at)} · {formatRelative(song.created_at)}
                          </div>
                        </div>
                        {song.link && (
                          <a
                            href={song.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                              width: '28px', height: '28px', borderRadius: '6px', flexShrink: 0,
                              background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)',
                              color: 'var(--text-tertiary)', textDecoration: 'none',
                              transition: 'color 0.15s ease, border-color 0.15s ease',
                            }}
                            aria-label={`Open ${song.name}`}
                          >
                            <svg width="12" height="12" viewBox="0 0 20 20" fill="none">
                              <path d="M5 5h10v10M5 15L15 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .music-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  )
}

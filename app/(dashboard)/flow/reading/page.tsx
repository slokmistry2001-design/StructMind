import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getReadingStats, getBooks, getCurrentBook } from '@/lib/supabase/reading'
import KpiCard from '@/components/dashboard/KpiCard'
import type { Book, BookStatus } from '@/lib/supabase/reading'
import { IconChevronLeft } from '@/components/ui/Icons'
import FlowSwitcherStrip from '@/components/ui/FlowSwitcherStrip'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const STATUS_ORDER: BookStatus[] = ['reading', 'finished', 'want_to_read']
const STATUS_LABEL: Record<BookStatus, string> = {
  reading:      'Reading',
  finished:     'Finished',
  want_to_read: 'Want to Read',
}
const STATUS_COLOR: Record<BookStatus, string> = {
  reading:      'var(--accent-grass)',
  finished:     'var(--accent-teal)',
  want_to_read: 'var(--text-tertiary)',
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="10" height="10" viewBox="0 0 24 24"
          fill={i < rating ? '#8AAA5A' : 'none'}
          stroke={i < rating ? '#8AAA5A' : 'var(--border-emphasis)'}
          strokeWidth="1.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  )
}

// ── Icon ─────────────────────────────────────────────────────────────────────

function IconBook({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function ReadingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const [stats, books, currentBook] = await Promise.all([
    getReadingStats(uid),
    getBooks(uid),
    getCurrentBook(uid),
  ])

  const accent = '#8AAA5A'

  // Group books by status for section rendering
  const grouped = STATUS_ORDER.reduce<Record<BookStatus, Book[]>>((acc, s) => {
    acc[s] = books.filter(b => b.status === s)
    return acc
  }, { reading: [], finished: [], want_to_read: [] })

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
            background: 'rgba(138,170,90,0.1)',
            border: '1px solid rgba(138,170,90,0.22)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <IconBook size={20} color={accent} />
          </div>
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
              fontWeight: 500,
              color: 'var(--text-primary)',
              marginBottom: '3px',
            }}>
              Reading Flow
            </h1>
            <p style={{
              fontFamily: 'DM Mono, monospace',
              color: 'var(--text-tertiary)',
              fontSize: '0.75rem',
              letterSpacing: '0.04em',
            }}>
              Books · Progress · Library
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div
        className="reading-kpi-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }}
      >
        <KpiCard
          label="Books Finished"
          value={`${stats.booksFinished}`}
          accent={accent}
          sub={<span style={{ color: 'var(--text-tertiary)' }}>all time</span>}
        />
        <KpiCard
          label="Currently Reading"
          value={`${stats.currentlyReading}`}
          accent="var(--accent-cyan)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>in progress</span>}
        />
        <KpiCard
          label="Want to Read"
          value={`${stats.wantToRead}`}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>on the list</span>}
        />
        <KpiCard
          label="Avg Days / Week"
          value={`${stats.avgReadingDaysPerWeek}`}
          accent="var(--accent-coral)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>reading days</span>}
        />
      </div>

      {/* ── Current Book Card ───────────────────────────────────────────────── */}
      {currentBook && (
        <div style={{ marginBottom: '28px' }}>
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.625rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--text-tertiary)',
            display: 'block',
            marginBottom: '8px',
          }}>
            Now Reading
          </span>

          <div className="reading-current-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{
                  fontFamily: 'Cormorant Garamond, Georgia, serif',
                  fontSize: 'clamp(1.1rem, 2vw, 1.4rem)',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  marginBottom: '4px',
                  lineHeight: 1.2,
                }}>
                  {currentBook.title}
                </h2>
                {currentBook.author && (
                  <p style={{
                    fontFamily: 'DM Sans, sans-serif',
                    color: 'var(--text-secondary)',
                    fontSize: '0.875rem',
                    marginBottom: '6px',
                  }}>
                    {currentBook.author}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {currentBook.genre && (
                    <span style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '0.5rem',
                      letterSpacing: '0.09em',
                      textTransform: 'uppercase',
                      color: 'var(--text-tertiary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      padding: '2px 6px',
                    }}>
                      {currentBook.genre}
                    </span>
                  )}
                  {currentBook.started_at && (
                    <span style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '0.5625rem',
                      color: 'var(--text-tertiary)',
                      letterSpacing: '0.04em',
                    }}>
                      Started {formatDate(currentBook.started_at)} · {currentBook.daysSinceStarted}d in
                    </span>
                  )}
                </div>
              </div>

              {/* Reading pulse dot */}
              <div style={{
                width: '10px', height: '10px',
                borderRadius: '50%',
                background: accent,
                flexShrink: 0,
                marginTop: '4px',
                boxShadow: `0 0 0 4px rgba(138,170,90,0.15)`,
              }} />
            </div>

            {/* Progress bar — days in / 30-day read target */}
            <div style={{ marginTop: '16px' }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                marginBottom: '6px',
              }}>
                <span style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
                  color: 'var(--text-tertiary)', letterSpacing: '0.09em', textTransform: 'uppercase',
                }}>
                  Days in progress
                </span>
                <span style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                  color: accent, letterSpacing: '0.04em',
                }}>
                  {currentBook.daysSinceStarted}d
                </span>
              </div>
              <div style={{
                height: '4px', borderRadius: '2px',
                background: 'var(--border-subtle)', overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min(100, Math.round((currentBook.daysSinceStarted / 30) * 100))}%`,
                  borderRadius: '2px',
                  background: accent,
                  transition: 'width 0.3s ease',
                }} />
              </div>
            </div>

            {currentBook.notes && (
              <p style={{
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '0.8125rem',
                color: 'var(--text-tertiary)',
                marginTop: '12px',
                fontStyle: 'italic',
                lineHeight: 1.5,
              }}>
                {currentBook.notes}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Book List ───────────────────────────────────────────────────────── */}
      {books.length === 0 ? (
        <div className="card" style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          minHeight: '180px', gap: '8px', textAlign: 'center',
        }}>
          <div style={{ opacity: 0.25, marginBottom: '4px' }}>
            <IconBook size={28} color={accent} />
          </div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            No books logged yet
          </p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            Use Brain Dump to log books — "reading X by Y", "finished Z", "want to read A"
          </p>
        </div>
      ) : (
        STATUS_ORDER.map(status => {
          const section = grouped[status]
          if (section.length === 0) return null
          return (
            <div key={status} style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: '8px',
              }}>
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.625rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: STATUS_COLOR[status],
                }}>
                  {STATUS_LABEL[status]}
                </span>
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.5625rem',
                  color: 'var(--text-tertiary)',
                  letterSpacing: '0.06em',
                }}>
                  {section.length} book{section.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {section.map(book => (
                  <div key={book.id} className="book-card">
                    <div style={{
                      display: 'flex', alignItems: 'flex-start',
                      justifyContent: 'space-between', gap: '12px',
                    }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {/* Title + status badge */}
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          marginBottom: '3px', flexWrap: 'wrap',
                        }}>
                          <span style={{
                            fontFamily: 'DM Sans, sans-serif',
                            fontSize: '0.9375rem',
                            fontWeight: 500,
                            color: 'var(--text-primary)',
                          }}>
                            {book.title}
                          </span>
                          <span style={{
                            fontFamily: 'DM Mono, monospace',
                            fontSize: '0.475rem',
                            letterSpacing: '0.09em',
                            textTransform: 'uppercase',
                            color: STATUS_COLOR[status],
                            border: `1px solid ${STATUS_COLOR[status]}`,
                            borderRadius: '4px',
                            padding: '2px 5px',
                            opacity: 0.85,
                            flexShrink: 0,
                          }}>
                            {STATUS_LABEL[status]}
                          </span>
                        </div>

                        {/* Author */}
                        {book.author && (
                          <p style={{
                            fontFamily: 'DM Sans, sans-serif',
                            fontSize: '0.8125rem',
                            color: 'var(--text-secondary)',
                            marginBottom: '4px',
                          }}>
                            {book.author}
                          </p>
                        )}

                        {/* Genre + dates */}
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                          {book.genre && (
                            <span style={{
                              fontFamily: 'DM Mono, monospace',
                              fontSize: '0.5rem',
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              color: 'var(--text-tertiary)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: '4px',
                              padding: '2px 5px',
                            }}>
                              {book.genre}
                            </span>
                          )}
                          {book.started_at && (
                            <span style={{
                              fontFamily: 'DM Mono, monospace',
                              fontSize: '0.5375rem',
                              color: 'var(--text-tertiary)',
                              letterSpacing: '0.04em',
                            }}>
                              Started {formatDate(book.started_at)}
                            </span>
                          )}
                          {book.finished_at && (
                            <span style={{
                              fontFamily: 'DM Mono, monospace',
                              fontSize: '0.5375rem',
                              color: 'var(--text-tertiary)',
                              letterSpacing: '0.04em',
                            }}>
                              Finished {formatDate(book.finished_at)}
                            </span>
                          )}
                        </div>

                        {/* Notes */}
                        {book.notes && (
                          <p style={{
                            fontFamily: 'DM Sans, sans-serif',
                            fontSize: '0.8125rem',
                            color: 'var(--text-tertiary)',
                            marginTop: '6px',
                            fontStyle: 'italic',
                            lineHeight: 1.45,
                          }}>
                            {book.notes}
                          </p>
                        )}
                      </div>

                      {/* Rating (finished only) */}
                      {book.status === 'finished' && book.rating != null && (
                        <div style={{ flexShrink: 0, paddingTop: '2px' }}>
                          <StarRating rating={book.rating} />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })
      )}

      <style>{`
        .reading-current-card {
          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.018) 3px, rgba(200,184,154,0.018) 4px
            ),
            linear-gradient(160deg, rgba(255,255,255,0.02) 0%, transparent 60%),
            var(--surface);
          border: 1px solid rgba(138,170,90,0.28);
          border-radius: 10px;
          padding: 16px 18px;
          box-shadow: var(--shadow-card);
        }
        .book-card {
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
        .book-card:hover {
          transform: translateY(-1px);
          border-color: rgba(138,170,90,0.3);
        }
        @media (max-width: 640px) {
          .reading-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 374px) {
          .reading-kpi-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

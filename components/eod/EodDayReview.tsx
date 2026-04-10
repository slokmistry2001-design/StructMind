'use client'

import { useEffect, useRef, useState } from 'react'
import type { DayEntries, EodReview } from '@/lib/supabase/eod'
import EodMissingPrompts from './EodMissingPrompts'
import EodReflection, { type ReflectionState } from './EodReflection'
import EodRecurringTasks from './EodRecurringTasks'
import type { EodMemoryNote } from '@/lib/supabase/eod'

interface EodDayReviewProps {
  date: string
  onBack: () => void
  onNavigate: (date: string) => void
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

function todayIso(): string {
  return new Date().toISOString().split('T')[0]
}

// ── Flow accent colors ────────────────────────────────────────────────────────

const FLOW_COLOR: Record<string, string> = {
  health:    '#3D9E8C',
  nutrition: '#8AAA5A',
  books:     '#9B6FD4',
  expenses:  '#B8893A',
  academic:  '#9B6FD4',
  work:      '#B8893A',
  projects:  '#C4614A',
  songs:     '#3ABFBF',
  people:    '#3D9E8C',
  journal:   '#4BA8B8',
}

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <span style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: '10px',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-tertiary)',
        display: 'block',
        marginBottom: '12px',
      }}>{label}</span>
      {children}
    </div>
  )
}

// ── Entry card ────────────────────────────────────────────────────────────────

function EntryCard({ flow, children }: { flow: string; children: React.ReactNode }) {
  return (
    <div style={{
      background:
        'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),' +
        'var(--surface)',
      border: '1px solid var(--border-subtle)',
      borderLeft: `3px solid ${FLOW_COLOR[flow] ?? 'var(--border-emphasis)'}`,
      borderRadius: '8px',
      padding: '10px 12px',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    }}>
      {children}
    </div>
  )
}

function FieldRow({ label, value, missing }: { label: string; value: string | null | undefined; missing?: boolean }) {
  return (
    <div style={{
      display: 'flex',
      gap: '8px',
      alignItems: 'baseline',
      ...(missing ? {
        borderLeft: '2px solid var(--accent-amber)',
        paddingLeft: '8px',
        marginLeft: '-8px',
      } : {}),
    }}>
      <span style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: '9px',
        letterSpacing: '0.06em',
        color: missing ? 'var(--accent-amber)' : 'var(--text-tertiary)',
        textTransform: 'uppercase',
        flexShrink: 0,
      }}>
        {missing ? 'Missing' : label}
      </span>
      {!missing && (
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: 'var(--text-primary)' }}>
          {value ?? '—'}
        </span>
      )}
    </div>
  )
}

function FlowHeader({ flow, label, count }: { flow: string; label: string; count: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: FLOW_COLOR[flow] ?? 'var(--border-emphasis)', flexShrink: 0 }} />
      <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>
        {label}
      </span>
      <span style={{
        fontFamily: 'DM Mono, monospace', fontSize: '9px',
        color: 'var(--text-tertiary)', letterSpacing: '0.04em',
        background: 'var(--surface-elevated)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '3px', padding: '1px 5px',
      }}>
        {count}
      </span>
    </div>
  )
}

// ── Success overlay ───────────────────────────────────────────────────────────

function SuccessOverlay() {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: '16px',
    }}>
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="30" stroke="var(--accent-amber)" strokeWidth="2" />
        <polyline points="18,32 27,42 46,22"
          stroke="var(--accent-amber)" strokeWidth="3"
          strokeLinecap="round" strokeLinejoin="round"
        />
      </svg>
      <span style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: '22px', color: 'var(--accent-amber)', fontWeight: 500,
      }}>Day signed off</span>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function EodDayReview({ date, onBack, onNavigate }: EodDayReviewProps) {
  const [entries, setEntries] = useState<DayEntries | null>(null)
  const [flowsLoggedBefore, setFlowsLoggedBefore] = useState<string[]>([])
  const [review, setReview] = useState<EodReview | null>(null)
  const [notes, setNotes] = useState<EodMemoryNote[]>([])
  const [noteInput, setNoteInput] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showSignConfirm, setShowSignConfirm] = useState(false)
  const [showReopenInput, setShowReopenInput] = useState(false)
  const [reopenReason, setReopenReason] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)

  const [reflection, setReflection] = useState<ReflectionState>({
    rating: null, mood: null, wins: [], blockers: [], gratitude: '', reflection: '',
  })

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setLoading(true)
    setEntries(null)
    setReview(null)
    setShowSignConfirm(false)
    setShowReopenInput(false)
    setReopenReason('')
    scrollRef.current?.scrollTo(0, 0)

    Promise.all([
      fetch(`/api/eod/entries?date=${date}`).then(r => r.json()),
      fetch(`/api/eod?date=${date}`).then(r => r.json()),
      fetch(`/api/eod/memory-notes?date=${date}`).then(r => r.json()),
    ]).then(([entriesRes, reviewRes, notesRes]) => {
      setEntries(entriesRes.entries ?? null)
      setFlowsLoggedBefore(entriesRes.flowsLoggedBefore ?? [])
      if (reviewRes && !reviewRes.error) {
        const r: EodReview = reviewRes
        setReview(r)
        setReflection({
          rating: r.day_rating,
          mood: r.mood,
          wins: r.wins ?? [],
          blockers: r.blockers ?? [],
          gratitude: r.gratitude ?? '',
          reflection: r.reflection ?? '',
        })
      } else {
        setReflection({ rating: null, mood: null, wins: [], blockers: [], gratitude: '', reflection: '' })
      }
      setNotes(Array.isArray(notesRes) ? notesRes : [])
    }).finally(() => setLoading(false))
  }, [date])

  const isSigned = review?.is_signed ?? false
  const canSign = reflection.rating !== null

  // Derive which flows have entries today
  const flowsWithEntries: string[] = []
  if (entries) {
    if (entries.health.length > 0)    flowsWithEntries.push('health')
    if (entries.nutrition.length > 0) flowsWithEntries.push('nutrition')
    if (entries.books.length > 0)     flowsWithEntries.push('reading')
    if (entries.expenses.length > 0)  flowsWithEntries.push('money')
    if (entries.academic.length > 0)  flowsWithEntries.push('academic')
    if (entries.work.length > 0)      flowsWithEntries.push('work')
    if (entries.projects.length > 0)  flowsWithEntries.push('projects')
    if (entries.songs.length > 0)     flowsWithEntries.push('music')
    if (entries.journal.length > 0)   flowsWithEntries.push('journal')
  }

  async function handleSignOff() {
    if (!canSign) return
    if (!showSignConfirm) { setShowSignConfirm(true); return }
    setSaving(true)
    setShowSignConfirm(false)
    try {
      await fetch('/api/eod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          is_signed: true,
          day_rating: reflection.rating,
          mood: reflection.mood,
          wins: reflection.wins,
          blockers: reflection.blockers,
          gratitude: reflection.gratitude || null,
          reflection: reflection.reflection || null,
        }),
      })
      setShowSuccess(true)
      setTimeout(() => { setShowSuccess(false); onBack() }, 1500)
    } finally {
      setSaving(false)
    }
  }

  async function handleReopen() {
    if (!reopenReason.trim()) return
    setSaving(true)
    try {
      await fetch('/api/eod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          is_signed: false,
          reopen_reason: reopenReason.trim(),
          reopened_at: new Date().toISOString(),
        }),
      })
      setReview(prev => prev ? { ...prev, is_signed: false, reopen_reason: reopenReason } : prev)
      setShowReopenInput(false)
      setReopenReason('')
    } finally {
      setSaving(false)
    }
  }

  async function handleAddNote() {
    if (!noteInput.trim()) return
    setSavingNote(true)
    try {
      await fetch('/api/eod/memory-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, note: noteInput.trim() }),
      })
      const updated = await fetch(`/api/eod/memory-notes?date=${date}`).then(r => r.json())
      setNotes(Array.isArray(updated) ? updated : [])
      setNoteInput('')
    } finally {
      setSavingNote(false)
    }
  }

  const isToday = date === todayIso()
  const hasNext = date < todayIso()

  return (
    <>
      {showSuccess && <SuccessOverlay />}

      <div style={{
        position: 'fixed', inset: 0, zIndex: 400,
        background: 'var(--bg-base)',
        overflowY: 'auto',
        scrollbarWidth: 'none',
      }} ref={scrollRef}>

        {/* Sticky header */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 10,
          background: 'var(--bg-base)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '0 24px',
        }}>
          {/* Main header row */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            height: '60px', gap: '12px',
          }}>
            {/* Back */}
            <button
              onClick={onBack}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif',
                fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px',
                flexShrink: 0, padding: 0,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <polyline points="10,3 5,8 10,13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back
            </button>

            {/* Date title */}
            <h2 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: '24px', fontWeight: 500,
              color: 'var(--text-primary)', margin: 0,
              flex: 1, textAlign: 'center', lineHeight: 1,
            }}>
              {formatFullDate(date)}
            </h2>

            {/* Right side: signed state or sign button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              {isSigned ? (
                <>
                  <span style={{
                    fontFamily: 'DM Mono, monospace', fontSize: '9px',
                    color: 'var(--accent-grass)',
                    border: '1px solid var(--accent-grass)',
                    borderRadius: '4px', padding: '2px 6px',
                    letterSpacing: '0.06em',
                  }}>SIGNED</span>
                  <button
                    onClick={() => setShowReopenInput(v => !v)}
                    style={{
                      background: 'transparent',
                      border: '1px solid var(--border-emphasis)',
                      borderRadius: '6px', padding: '5px 10px',
                      fontFamily: 'DM Mono, monospace', fontSize: '10px',
                      color: 'var(--text-secondary)', cursor: 'pointer',
                      letterSpacing: '0.04em',
                    }}
                  >Reopen</button>
                </>
              ) : (
                <button
                  onClick={handleSignOff}
                  disabled={!canSign || saving}
                  style={{
                    background: canSign ? 'var(--accent-coral)' : 'var(--surface-elevated)',
                    border: 'none', borderRadius: '6px', padding: '7px 14px',
                    fontFamily: 'DM Mono, monospace', fontSize: '11px',
                    color: canSign ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    cursor: canSign && !saving ? 'pointer' : 'not-allowed',
                    letterSpacing: '0.06em',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {saving ? 'SAVING...' : showSignConfirm ? 'CONFIRM?' : 'SIGN OFF'}
                </button>
              )}
            </div>
          </div>

          {/* Reopen input */}
          {showReopenInput && (
            <div style={{ padding: '10px 0', display: 'flex', gap: '8px' }}>
              <input
                value={reopenReason}
                onChange={e => setReopenReason(e.target.value)}
                placeholder="Reason for reopening (required)"
                style={{
                  flex: 1,
                  background: 'var(--surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '6px', padding: '7px 10px',
                  fontFamily: 'DM Sans, sans-serif', fontSize: '13px',
                  color: 'var(--text-primary)', outline: 'none',
                }}
              />
              <button
                onClick={handleReopen}
                disabled={!reopenReason.trim() || saving}
                style={{
                  padding: '7px 12px',
                  background: reopenReason.trim() ? 'var(--accent-coral)' : 'var(--surface-elevated)',
                  border: 'none', borderRadius: '6px',
                  fontFamily: 'DM Mono, monospace', fontSize: '10px',
                  color: 'var(--text-primary)', cursor: reopenReason.trim() ? 'pointer' : 'not-allowed',
                  opacity: reopenReason.trim() ? 1 : 0.5,
                }}
              >Confirm</button>
            </div>
          )}

          {/* Prev / Next nav */}
          <div style={{
            display: 'flex', gap: '20px', paddingBottom: '10px',
            justifyContent: 'center',
          }}>
            <button
              onClick={() => onNavigate(shiftDate(date, -1))}
              style={navBtnStyle}
            >‹ Previous Day</button>
            {!isToday && hasNext && (
              <button
                onClick={() => onNavigate(shiftDate(date, 1))}
                style={navBtnStyle}
              >Next Day ›</button>
            )}
          </div>
        </div>

        {/* Body */}
        <div style={{ maxWidth: '680px', margin: '0 auto', padding: '28px 24px 60px' }}>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
              {[0, 1, 2].map(i => (
                <div key={i} className="eod-shimmer" style={{ height: '64px', borderRadius: '8px' }} />
              ))}
            </div>
          ) : (
            <>
              {/* ── Section 1: Entries ───────────────────────────────────────── */}
              <Section label="Entries">
                {flowsWithEntries.length === 0 ? (
                  <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                    No entries found for this day
                  </span>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {entries!.health.length > 0 && (
                      <div>
                        <FlowHeader flow="health" label="Health" count={entries!.health.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.health.map(e => (
                            <EntryCard key={e.id} flow="health">
                              <FieldRow label="Type" value={e.type} missing={!e.type} />
                              <FieldRow label="Duration" value={e.duration ? `${e.duration} min` : null} missing={!e.duration} />
                              {e.notes && <FieldRow label="Notes" value={e.notes} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.nutrition.length > 0 && (
                      <div>
                        <FlowHeader flow="nutrition" label="Nutrition" count={entries!.nutrition.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.nutrition.map(e => (
                            <EntryCard key={e.id} flow="nutrition">
                              <FieldRow label="Meal" value={e.meal_name} />
                              <FieldRow label="Calories" value={e.calories ? `${e.calories} kcal` : null} missing={!e.calories} />
                              <FieldRow label="Protein" value={e.protein ? `${e.protein}g` : null} missing={!e.protein} />
                              {e.meal_type && <FieldRow label="Type" value={e.meal_type} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.books.length > 0 && (
                      <div>
                        <FlowHeader flow="books" label="Reading" count={entries!.books.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.books.map(e => (
                            <EntryCard key={e.id} flow="books">
                              <FieldRow label="Title" value={e.title} />
                              {e.author && <FieldRow label="Author" value={e.author} />}
                              <FieldRow label="Status" value={e.status} missing={!e.status} />
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.expenses.length > 0 && (
                      <div>
                        <FlowHeader flow="expenses" label="Money" count={entries!.expenses.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.expenses.map(e => (
                            <EntryCard key={e.id} flow="expenses">
                              <FieldRow label="Description" value={e.description} missing={!e.description} />
                              <FieldRow label="Amount" value={e.amount != null ? `$${e.amount.toFixed(2)}` : null} missing={e.amount == null} />
                              <FieldRow label="Category" value={e.category} missing={!e.category} />
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.academic.length > 0 && (
                      <div>
                        <FlowHeader flow="academic" label="Academic" count={entries!.academic.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.academic.map(e => (
                            <EntryCard key={e.id} flow="academic">
                              {e.course && <FieldRow label="Course" value={e.course} />}
                              <FieldRow label="Assignment" value={e.assignment} missing={!e.assignment} />
                              {e.notes && <FieldRow label="Notes" value={e.notes} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.work.length > 0 && (
                      <div>
                        <FlowHeader flow="work" label="Work" count={entries!.work.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.work.map(e => (
                            <EntryCard key={e.id} flow="work">
                              {e.notes && <FieldRow label="Notes" value={e.notes} />}
                              {(e.wins ?? []).length > 0 && <FieldRow label="Wins" value={(e.wins ?? []).join(', ')} />}
                              {(e.blockers ?? []).length > 0 && <FieldRow label="Blockers" value={(e.blockers ?? []).join(', ')} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.projects.length > 0 && (
                      <div>
                        <FlowHeader flow="projects" label="Projects" count={entries!.projects.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.projects.map(e => (
                            <EntryCard key={e.id} flow="projects">
                              <FieldRow label="Project" value={e.project_name} missing={!e.project_name} />
                              {e.milestone && <FieldRow label="Milestone" value={e.milestone} />}
                              {e.notes && <FieldRow label="Notes" value={e.notes} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.songs.length > 0 && (
                      <div>
                        <FlowHeader flow="songs" label="Music" count={entries!.songs.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.songs.map(e => (
                            <EntryCard key={e.id} flow="songs">
                              <FieldRow label="Song" value={e.name} />
                              {e.artist && <FieldRow label="Artist" value={e.artist} />}
                              {e.mood && <FieldRow label="Mood" value={e.mood} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.people.length > 0 && (
                      <div>
                        <FlowHeader flow="people" label="People" count={entries!.people.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.people.map(e => (
                            <EntryCard key={e.id} flow="people">
                              <FieldRow label="Name" value={e.name} />
                              {e.relationship && <FieldRow label="Relationship" value={e.relationship} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                    {entries!.journal.length > 0 && (
                      <div>
                        <FlowHeader flow="journal" label="Journal" count={entries!.journal.length} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {entries!.journal.map(e => (
                            <EntryCard key={e.id} flow="journal">
                              {e.mood && <FieldRow label="Mood" value={e.mood} />}
                              {e.text && <FieldRow label="Entry" value={e.text} />}
                              {e.gratitude && <FieldRow label="Gratitude" value={e.gratitude} />}
                              {e.tag && <FieldRow label="Tag" value={e.tag} />}
                            </EntryCard>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </Section>

              {/* ── Section 2: Missing prompts ───────────────────────────────── */}
              {flowsLoggedBefore.length > 0 && (
                <Section label="Did you...">
                  <EodMissingPrompts
                    flowsWithEntries={flowsWithEntries}
                    flowsLoggedBefore={flowsLoggedBefore}
                  />
                </Section>
              )}

              {/* ── Section 3: Reflection ────────────────────────────────────── */}
              <Section label="Reflection">
                {!canSign && (
                  <div style={{
                    background: 'rgba(184,137,58,0.08)',
                    border: '1px solid rgba(184,137,58,0.25)',
                    borderRadius: '6px', padding: '8px 12px',
                    marginBottom: '16px',
                    fontFamily: 'DM Mono, monospace', fontSize: '10px',
                    color: 'var(--accent-amber)', letterSpacing: '0.04em',
                  }}>
                    Set a day rating to enable Sign Off
                  </div>
                )}
                <EodReflection state={reflection} onChange={setReflection} />
              </Section>

              {/* ── Section 4: Recurring tasks ───────────────────────────────── */}
              <Section label="Daily Checklist">
                <EodRecurringTasks date={date} />
              </Section>

              {/* ── Section 5: Memory notes ──────────────────────────────────── */}
              <Section label="Memory Notes">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {notes.map(n => (
                    <div key={n.id} style={{
                      background: 'var(--surface)',
                      borderLeft: '3px solid var(--accent-cyan)',
                      borderRadius: '6px',
                      padding: '10px 12px',
                      display: 'flex', flexDirection: 'column', gap: '4px',
                    }}>
                      <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '14px', color: 'var(--text-primary)' }}>
                        {n.note}
                      </span>
                      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '9px', color: 'var(--text-tertiary)' }}>
                        {new Date(n.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      value={noteInput}
                      onChange={e => setNoteInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handleAddNote() }}
                      placeholder="Add a memory note..."
                      style={{
                        flex: 1,
                        background: 'var(--surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '6px', padding: '8px 10px',
                        fontFamily: 'DM Sans, sans-serif', fontSize: '13px',
                        color: 'var(--text-primary)', outline: 'none',
                      }}
                    />
                    <button
                      onClick={handleAddNote}
                      disabled={savingNote || !noteInput.trim()}
                      style={{
                        padding: '8px 12px',
                        background: noteInput.trim() ? 'var(--surface-elevated)' : 'var(--surface)',
                        border: '1px solid var(--border-emphasis)',
                        borderRadius: '6px',
                        fontFamily: 'DM Mono, monospace', fontSize: '11px',
                        color: 'var(--text-secondary)',
                        cursor: noteInput.trim() && !savingNote ? 'pointer' : 'not-allowed',
                        opacity: noteInput.trim() ? 1 : 0.5,
                      }}
                    >+</button>
                  </div>
                </div>
              </Section>
            </>
          )}
        </div>
      </div>

      <style>{`
        .eod-shimmer {
          background: linear-gradient(90deg, var(--border-subtle) 25%, var(--surface-elevated) 50%, var(--border-subtle) 75%);
          background-size: 200% 100%;
          animation: eod-shimmer 1.4s infinite;
        }
        @keyframes eod-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </>
  )
}

const navBtnStyle: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer',
  fontFamily: 'DM Mono, monospace', fontSize: '11px',
  color: 'var(--text-tertiary)', letterSpacing: '0.04em',
  padding: '2px 0',
}

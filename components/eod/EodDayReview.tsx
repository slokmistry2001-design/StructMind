'use client'

import { useEffect, useRef, useState } from 'react'
import type {
  DayEntries, EodReview, EodMemoryNote,
  WorkoutLog, NutritionLog, BookEntry, Expense,
  AcademicLog, WorkLog, ProjectLog, SongEntry, PersonEntry, JournalEntry,
} from '@/lib/supabase/eod'
import EodMissingPrompts from './EodMissingPrompts'
import EodReflection, { type ReflectionState } from './EodReflection'
import EodRecurringTasks from './EodRecurringTasks'

interface EodDayReviewProps {
  date: string
  onBack: () => void
  onNavigate: (date: string) => void
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatFullDate(d: string) {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}
function shiftDate(d: string, n: number) {
  const dt = new Date(d + 'T12:00:00'); dt.setDate(dt.getDate() + n)
  return dt.toISOString().split('T')[0]
}
function todayIso() { return new Date().toISOString().split('T')[0] }

// ── Flow colors + table map ───────────────────────────────────────────────────

const FLOW_COLOR: Record<string, string> = {
  health:    'var(--accent-teal)',
  nutrition: 'var(--accent-grass)',
  books:     'var(--accent-purple)',
  expenses:  'var(--accent-amber)',
  academic:  'var(--accent-cyan)',
  work:      'var(--flow-work)',
  projects:  'var(--accent-coral)',
  songs:     'var(--accent-teal)',
  people:    'var(--accent-grass)',
  journal:   'var(--accent-cyan)',
}

const FLOW_TABLE: Record<string, string> = {
  health: 'workout_logs', nutrition: 'nutrition_logs', books: 'books',
  expenses: 'expenses', academic: 'academic_logs', work: 'work_logs',
  projects: 'project_logs', songs: 'songs', journal: 'journal_entries',
}

// ── SVG icons ─────────────────────────────────────────────────────────────────

function PencilIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
      <path d="M8.5 1.5L10.5 3.5L4 10H2V8L8.5 1.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function BackArrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <polyline points="10,3 5,8 10,13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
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
        <circle cx="32" cy="32" r="30" stroke="var(--accent-amber)" strokeWidth="2"/>
        <polyline points="18,32 27,42 46,22" stroke="var(--accent-amber)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <span style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '22px', color: 'var(--accent-amber)', fontWeight: 500 }}>
        Day signed off
      </span>
    </div>
  )
}

// ── Column header ─────────────────────────────────────────────────────────────

function ColHeader({ label }: { label: string }) {
  return (
    <div style={{
      borderBottom: '1px solid var(--border-subtle)',
      paddingBottom: '8px', marginBottom: '12px',
    }}>
      <span style={{
        fontFamily: 'DM Mono, monospace', fontSize: '10px',
        letterSpacing: '0.1em', textTransform: 'uppercase',
        color: 'var(--text-tertiary)',
      }}>{label}</span>
    </div>
  )
}

// ── Entry card (compact, left col) ────────────────────────────────────────────

function entryTitle(flow: string, entry: unknown): string {
  const e = entry as Record<string, unknown>
  switch (flow) {
    case 'health':    return [e.type, e.duration ? `${e.duration}min` : null].filter(Boolean).join(' · ') || 'Workout'
    case 'nutrition': return [e.meal_name, e.calories ? `${e.calories}cal` : null].filter(Boolean).join(' · ') || 'Meal'
    case 'expenses':  return [e.description, e.amount != null ? `$${Number(e.amount).toFixed(2)}` : null].filter(Boolean).join(' · ') || 'Expense'
    case 'books':     return [e.title, e.status].filter(Boolean).join(' · ') || 'Book'
    case 'academic':  return [e.course, e.assignment].filter(Boolean).join(' · ') || 'Log'
    case 'work':      return String(e.notes || (e.wins as string[] | null)?.[0] || 'Work log').slice(0, 40)
    case 'projects':  return [e.project_name, e.milestone].filter(Boolean).join(' · ') || 'Project'
    case 'songs':     return [e.name, e.artist].filter(Boolean).join(' · ') || 'Song'
    case 'people':    return [e.name, e.relationship].filter(Boolean).join(' · ') || 'Person'
    case 'journal':   return [e.mood, e.tag].filter(Boolean).join(' · ') || 'Journal'
    default:          return 'Entry'
  }
}

interface CompactEntryCardProps {
  flow: string
  entry: unknown
  onClick: () => void
}

function CompactEntryCard({ flow, entry, onClick }: CompactEntryCardProps) {
  const [hov, setHov] = useState(false)
  const color = FLOW_COLOR[flow] ?? 'var(--border-emphasis)'
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderLeft: `3px solid ${color}`,
        borderRadius: '8px', padding: '8px 10px',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: '8px',
        transform: hov ? 'translateY(-1px)' : 'none',
        boxShadow: hov ? `0 0 8px rgba(184,137,58,0.25)` : 'none',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: '12px',
        color: 'var(--text-primary)', flex: 1,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {entryTitle(flow, entry)}
      </span>
      <span style={{ color: 'var(--text-tertiary)', flexShrink: 0 }}><PencilIcon /></span>
    </div>
  )
}

// ── Entry edit overlay ────────────────────────────────────────────────────────

interface EditState { flow: string; id: string; entry: Record<string, unknown> }

function PillOption({ label, selected, onSelect }: { label: string; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button" onClick={onSelect}
      style={{
        padding: '5px 10px', borderRadius: '5px',
        background: selected ? 'var(--surface-elevated)' : 'transparent',
        border: `1px solid ${selected ? 'var(--accent-coral)' : 'var(--border-subtle)'}`,
        color: selected ? 'var(--accent-coral)' : 'var(--text-secondary)',
        fontFamily: 'DM Mono, monospace', fontSize: '10px',
        letterSpacing: '0.04em', cursor: 'pointer',
        transition: 'all 0.12s ease',
      }}
    >{label}</button>
  )
}

function FieldLabel({ label }: { label: string }) {
  return (
    <span style={{
      fontFamily: 'DM Mono, monospace', fontSize: '9px',
      letterSpacing: '0.08em', textTransform: 'uppercase',
      color: 'var(--text-tertiary)', display: 'block', marginBottom: '6px',
    }}>{label}</span>
  )
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%', background: 'var(--surface)',
        border: '1px solid var(--border-subtle)', borderRadius: '6px',
        padding: '7px 10px', fontFamily: 'DM Sans, sans-serif', fontSize: '13px',
        color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box',
      }}
    />
  )
}

interface EntryEditOverlayProps {
  edit: EditState
  onSave: (fields: Record<string, unknown>) => Promise<void>
  onCancel: () => void
}

function EntryEditOverlay({ edit, onSave, onCancel }: EntryEditOverlayProps) {
  const [fields, setFields] = useState<Record<string, unknown>>({ ...edit.entry })
  const [saving, setSaving] = useState(false)
  const set = (k: string, v: unknown) => setFields(prev => ({ ...prev, [k]: v }))
  const str = (k: string) => String(fields[k] ?? '')
  const num = (k: string) => fields[k] != null ? Number(fields[k]) : null

  async function handleSave() {
    setSaving(true)
    try { await onSave(fields) } finally { setSaving(false) }
  }

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 10,
      background: 'var(--surface-elevated)',
      borderRadius: '12px', padding: '16px',
      overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', padding: 0, fontFamily: 'DM Sans, sans-serif', fontSize: '13px' }}>
          <BackArrow /> Cancel
        </button>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'var(--text-tertiary)', letterSpacing: '0.06em', textTransform: 'uppercase', marginLeft: 'auto' }}>
          Edit {edit.flow}
        </span>
      </div>

      {/* Health */}
      {edit.flow === 'health' && <>
        <div>
          <FieldLabel label="Type" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['cardio', 'strength', 'sport', 'mobility', 'other'].map(t => (
              <PillOption key={t} label={t} selected={str('type') === t} onSelect={() => set('type', t)} />
            ))}
          </div>
        </div>
        <div>
          <FieldLabel label="Duration (min)" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
            {[30, 45, 60, 90].map(n => (
              <PillOption key={n} label={`${n}`} selected={num('duration') === n} onSelect={() => set('duration', n)} />
            ))}
          </div>
          <TextInput value={str('duration')} onChange={v => set('duration', v ? parseInt(v) || v : null)} placeholder="Custom..." />
        </div>
        <div><FieldLabel label="Notes" /><TextInput value={str('notes')} onChange={v => set('notes', v)} placeholder="Notes..." /></div>
      </>}

      {/* Nutrition */}
      {edit.flow === 'nutrition' && <>
        <div><FieldLabel label="Meal name" /><TextInput value={str('meal_name')} onChange={v => set('meal_name', v)} placeholder="e.g. chicken rice" /></div>
        <div>
          <FieldLabel label="Calories" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
            {[300, 500, 700, 800].map(n => (
              <PillOption key={n} label={`${n}`} selected={num('calories') === n} onSelect={() => set('calories', n)} />
            ))}
          </div>
          <TextInput value={str('calories')} onChange={v => set('calories', v ? parseInt(v) || v : null)} placeholder="Custom..." />
        </div>
        <div>
          <FieldLabel label="Protein (g)" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
            {[20, 30, 40, 50].map(n => (
              <PillOption key={n} label={`${n}g`} selected={num('protein') === n} onSelect={() => set('protein', n)} />
            ))}
          </div>
          <TextInput value={str('protein')} onChange={v => set('protein', v ? parseInt(v) || v : null)} placeholder="Custom..." />
        </div>
        <div>
          <FieldLabel label="Meal type" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['breakfast', 'lunch', 'dinner', 'snack'].map(t => (
              <PillOption key={t} label={t} selected={str('meal_type') === t} onSelect={() => set('meal_type', t)} />
            ))}
          </div>
        </div>
      </>}

      {/* Expenses */}
      {edit.flow === 'expenses' && <>
        <div><FieldLabel label="Description" /><TextInput value={str('description')} onChange={v => set('description', v)} placeholder="What was it?" /></div>
        <div><FieldLabel label="Amount ($)" /><TextInput value={str('amount')} onChange={v => set('amount', v ? parseFloat(v) || v : null)} placeholder="0.00" /></div>
        <div>
          <FieldLabel label="Category" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['food', 'transport', 'health', 'entertainment', 'shopping', 'other'].map(c => (
              <PillOption key={c} label={c} selected={str('category') === c} onSelect={() => set('category', c)} />
            ))}
          </div>
        </div>
      </>}

      {/* Books */}
      {edit.flow === 'books' && <>
        <div><FieldLabel label="Title" /><TextInput value={str('title')} onChange={v => set('title', v)} /></div>
        <div><FieldLabel label="Author" /><TextInput value={str('author')} onChange={v => set('author', v)} /></div>
        <div>
          <FieldLabel label="Status" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['reading', 'finished', 'paused', 'want to read'].map(s => (
              <PillOption key={s} label={s} selected={str('status') === s} onSelect={() => set('status', s)} />
            ))}
          </div>
        </div>
      </>}

      {/* Academic */}
      {edit.flow === 'academic' && <>
        <div><FieldLabel label="Course" /><TextInput value={str('course')} onChange={v => set('course', v)} /></div>
        <div><FieldLabel label="Assignment" /><TextInput value={str('assignment')} onChange={v => set('assignment', v)} /></div>
        <div><FieldLabel label="Notes" /><TextInput value={str('notes')} onChange={v => set('notes', v)} /></div>
      </>}

      {/* Work */}
      {edit.flow === 'work' && <>
        <div><FieldLabel label="Notes" /><TextInput value={str('notes')} onChange={v => set('notes', v)} /></div>
      </>}

      {/* Projects */}
      {edit.flow === 'projects' && <>
        <div><FieldLabel label="Project name" /><TextInput value={str('project_name')} onChange={v => set('project_name', v)} /></div>
        <div><FieldLabel label="Milestone" /><TextInput value={str('milestone')} onChange={v => set('milestone', v)} /></div>
        <div><FieldLabel label="Notes" /><TextInput value={str('notes')} onChange={v => set('notes', v)} /></div>
      </>}

      {/* Songs */}
      {edit.flow === 'songs' && <>
        <div><FieldLabel label="Song name" /><TextInput value={str('name')} onChange={v => set('name', v)} /></div>
        <div><FieldLabel label="Artist" /><TextInput value={str('artist')} onChange={v => set('artist', v)} /></div>
        <div>
          <FieldLabel label="Mood" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['happy', 'sad', 'energetic', 'calm', 'focused'].map(m => (
              <PillOption key={m} label={m} selected={str('mood') === m} onSelect={() => set('mood', m)} />
            ))}
          </div>
        </div>
      </>}

      {/* Journal */}
      {edit.flow === 'journal' && <>
        <div>
          <FieldLabel label="Mood" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['great', 'good', 'neutral', 'low', 'rough'].map(m => (
              <PillOption key={m} label={m} selected={str('mood') === m} onSelect={() => set('mood', m)} />
            ))}
          </div>
        </div>
        <div><FieldLabel label="Entry" /><TextInput value={str('text')} onChange={v => set('text', v)} /></div>
        <div><FieldLabel label="Gratitude" /><TextInput value={str('gratitude')} onChange={v => set('gratitude', v)} /></div>
        <div><FieldLabel label="Tag" /><TextInput value={str('tag')} onChange={v => set('tag', v)} /></div>
      </>}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '8px' }}>
        <button
          onClick={handleSave} disabled={saving}
          style={{
            flex: 1, padding: '9px', background: 'var(--accent-coral)',
            border: 'none', borderRadius: '6px',
            fontFamily: 'DM Mono, monospace', fontSize: '11px',
            color: 'var(--text-primary)', cursor: saving ? 'not-allowed' : 'pointer',
            opacity: saving ? 0.6 : 1, letterSpacing: '0.06em',
          }}
        >{saving ? 'SAVING...' : 'SAVE CHANGES'}</button>
        <button
          onClick={onCancel}
          style={{
            flex: 1, padding: '9px', background: 'transparent',
            border: '1px solid var(--border-emphasis)', borderRadius: '6px',
            fontFamily: 'DM Mono, monospace', fontSize: '11px',
            color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '0.06em',
          }}
        >CANCEL</button>
      </div>
    </div>
  )
}

// ── Section divider for middle col ────────────────────────────────────────────

function SectionDivider({ label }: { label: string }) {
  return (
    <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px', marginBottom: '12px', marginTop: '24px' }}>
      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>{label}</span>
    </div>
  )
}

// ── Memory Notes section ──────────────────────────────────────────────────────

interface MemoryNotesSectionProps {
  notes: EodMemoryNote[]
  noteInput: string
  onNoteChange: (v: string) => void
  onAddNote: () => void
  savingNote: boolean
}

function MemoryNotesSection({ notes, noteInput, onNoteChange, onAddNote, savingNote }: MemoryNotesSectionProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {notes.map(n => (
        <div key={n.id} style={{
          background: 'var(--surface)', borderLeft: '3px solid var(--accent-cyan)',
          borderRadius: '6px', padding: '10px 12px',
          display: 'flex', flexDirection: 'column', gap: '4px',
        }}>
          <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: 'var(--text-primary)' }}>{n.note}</span>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '9px', color: 'var(--text-tertiary)' }}>
            {new Date(n.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      ))}
      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          value={noteInput} onChange={e => onNoteChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') onAddNote() }}
          placeholder="Add a memory note..."
          style={{
            flex: 1, background: 'var(--surface)', border: '1px solid var(--border-subtle)',
            borderRadius: '6px', padding: '7px 10px', fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px', color: 'var(--text-primary)', outline: 'none',
          }}
        />
        <button
          onClick={onAddNote} disabled={savingNote || !noteInput.trim()}
          style={{
            padding: '7px 12px', background: noteInput.trim() ? 'var(--surface-elevated)' : 'var(--surface)',
            border: '1px solid var(--border-emphasis)', borderRadius: '6px',
            fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'var(--text-secondary)',
            cursor: noteInput.trim() && !savingNote ? 'pointer' : 'not-allowed',
            opacity: noteInput.trim() ? 1 : 0.5,
          }}
        >+</button>
      </div>
    </div>
  )
}

// ── Sign Off button ───────────────────────────────────────────────────────────

interface SignOffBtnProps {
  canSign: boolean; saving: boolean; showConfirm: boolean; isSigned: boolean; onSignOff: () => void
}
function SignOffBtn({ canSign, saving, showConfirm, isSigned, onSignOff }: SignOffBtnProps) {
  if (isSigned) return null
  return (
    <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
      {!canSign && (
        <div style={{
          background: 'var(--surface)', borderLeft: '3px solid var(--accent-amber)',
          borderRadius: '4px', padding: '8px 10px', marginBottom: '10px',
          fontFamily: 'DM Mono, monospace', fontSize: '10px',
          color: 'var(--accent-amber)', letterSpacing: '0.04em',
        }}>Set a day rating first</div>
      )}
      <button
        onClick={onSignOff} disabled={!canSign || saving}
        style={{
          width: '100%', padding: '11px',
          background: canSign ? 'var(--accent-coral)' : 'var(--surface-elevated)',
          border: 'none', borderRadius: '8px',
          fontFamily: 'DM Mono, monospace', fontSize: '12px',
          color: canSign ? 'var(--text-primary)' : 'var(--text-tertiary)',
          cursor: canSign && !saving ? 'pointer' : 'not-allowed',
          letterSpacing: '0.08em', transition: 'all 0.15s ease',
        }}
        onMouseEnter={e => { if (canSign) e.currentTarget.style.boxShadow = '0 0 16px rgba(156,74,50,0.4)' }}
        onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none' }}
      >
        {saving ? 'SAVING...' : showConfirm ? 'CONFIRM SIGN OFF?' : 'SIGN OFF'}
      </button>
    </div>
  )
}

// ── Flow group for left col ───────────────────────────────────────────────────

interface FlowGroupProps {
  flow: string
  label: string
  entries: unknown[]
  onEdit: (id: string, entry: unknown) => void
}

function FlowGroup({ flow, label, entries, onEdit }: FlowGroupProps) {
  const color = FLOW_COLOR[flow] ?? 'var(--border-emphasis)'
  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: color, flexShrink: 0 }} />
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '9px', color: 'var(--text-tertiary)',
          background: 'var(--surface-elevated)', border: '1px solid var(--border-subtle)',
          borderRadius: '3px', padding: '1px 4px',
        }}>{entries.length}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {entries.map((e) => {
          const entry = e as Record<string, unknown>
          return (
            <CompactEntryCard
              key={entry.id as string}
              flow={flow}
              entry={entry}
              onClick={() => onEdit(entry.id as string, entry)}
            />
          )
        })}
      </div>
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
  const [editEntry, setEditEntry] = useState<EditState | null>(null)
  const [mobilePage, setMobilePage] = useState<0 | 1>(0)
  const touchStartX = useRef<number | null>(null)

  const [reflection, setReflection] = useState<ReflectionState>({
    rating: null, mood: null, wins: [], blockers: [], gratitude: '', reflection: '',
  })

  useEffect(() => {
    setLoading(true)
    setEntries(null)
    setReview(null)
    setShowSignConfirm(false)
    setShowReopenInput(false)
    setReopenReason('')
    setEditEntry(null)
    setMobilePage(0)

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
          rating: r.day_rating, mood: r.mood,
          wins: r.wins ?? [], blockers: r.blockers ?? [],
          gratitude: r.gratitude ?? '', reflection: r.reflection ?? '',
        })
      } else {
        setReflection({ rating: null, mood: null, wins: [], blockers: [], gratitude: '', reflection: '' })
      }
      setNotes(Array.isArray(notesRes) ? notesRes : [])
    }).finally(() => setLoading(false))
  }, [date])

  const isSigned = review?.is_signed ?? false
  const canSign = reflection.rating !== null
  const isToday = date === todayIso()
  const hasNext = date < todayIso()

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
    setSaving(true); setShowSignConfirm(false)
    try {
      await fetch('/api/eod', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date, is_signed: true,
          day_rating: reflection.rating, mood: reflection.mood,
          wins: reflection.wins, blockers: reflection.blockers,
          gratitude: reflection.gratitude || null, reflection: reflection.reflection || null,
        }),
      })
      setShowSuccess(true)
      setTimeout(() => { setShowSuccess(false); onBack() }, 1500)
    } finally { setSaving(false) }
  }

  async function handleReopen() {
    if (!reopenReason.trim()) return
    setSaving(true)
    try {
      await fetch('/api/eod', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, is_signed: false, reopen_reason: reopenReason.trim(), reopened_at: new Date().toISOString() }),
      })
      setReview(prev => prev ? { ...prev, is_signed: false, reopen_reason: reopenReason } : prev)
      setShowReopenInput(false); setReopenReason('')
    } finally { setSaving(false) }
  }

  async function handleAddNote() {
    if (!noteInput.trim()) return
    setSavingNote(true)
    try {
      await fetch('/api/eod/memory-notes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, note: noteInput.trim() }),
      })
      const updated = await fetch(`/api/eod/memory-notes?date=${date}`).then(r => r.json())
      setNotes(Array.isArray(updated) ? updated : [])
      setNoteInput('')
    } finally { setSavingNote(false) }
  }

  function openEdit(flow: string, id: string, entry: unknown) {
    setEditEntry({ flow, id, entry: entry as Record<string, unknown> })
  }

  async function handleSaveEdit(fields: Record<string, unknown>) {
    if (!editEntry) return
    const table = FLOW_TABLE[editEntry.flow]
    if (!table) return
    await fetch('/api/eod/entry', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table, id: editEntry.id, fields }),
    })
    // Refresh entries
    const res = await fetch(`/api/eod/entries?date=${date}`).then(r => r.json())
    setEntries(res.entries ?? null)
    setEditEntry(null)
  }

  // Touch handlers for mobile swipe
  function onTouchStart(e: React.TouchEvent) { touchStartX.current = e.touches[0].clientX }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (dx < -40 && mobilePage === 0) setMobilePage(1)
    if (dx > 40  && mobilePage === 1) setMobilePage(0)
  }

  // ── Skeleton ──────────────────────────────────────────────────────────────

  const skeleton = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '4px 0' }}>
      {[0, 1, 2].map(i => <div key={i} className="eod-shimmer" style={{ height: '52px', borderRadius: '8px' }} />)}
    </div>
  )

  // ── Left col content ──────────────────────────────────────────────────────

  const leftContent = (
    <div style={{ position: 'relative', height: '100%' }}>
      {loading ? skeleton : (
        <>
          {entries && (
            <>
              {entries.health.length > 0    && <FlowGroup flow="health"    label="Health"    entries={entries.health    as unknown[]} onEdit={(id, e) => openEdit('health',    id, e)} />}
              {entries.nutrition.length > 0 && <FlowGroup flow="nutrition" label="Nutrition" entries={entries.nutrition as unknown[]} onEdit={(id, e) => openEdit('nutrition', id, e)} />}
              {entries.books.length > 0     && <FlowGroup flow="books"     label="Reading"   entries={entries.books     as unknown[]} onEdit={(id, e) => openEdit('books',     id, e)} />}
              {entries.expenses.length > 0  && <FlowGroup flow="expenses"  label="Money"     entries={entries.expenses  as unknown[]} onEdit={(id, e) => openEdit('expenses',  id, e)} />}
              {entries.academic.length > 0  && <FlowGroup flow="academic"  label="Academic"  entries={entries.academic  as unknown[]} onEdit={(id, e) => openEdit('academic',  id, e)} />}
              {entries.work.length > 0      && <FlowGroup flow="work"      label="Work"      entries={entries.work      as unknown[]} onEdit={(id, e) => openEdit('work',      id, e)} />}
              {entries.projects.length > 0  && <FlowGroup flow="projects"  label="Projects"  entries={entries.projects  as unknown[]} onEdit={(id, e) => openEdit('projects',  id, e)} />}
              {entries.songs.length > 0     && <FlowGroup flow="songs"     label="Music"     entries={entries.songs     as unknown[]} onEdit={(id, e) => openEdit('songs',     id, e)} />}
              {entries.journal.length > 0   && <FlowGroup flow="journal"   label="Journal"   entries={entries.journal   as unknown[]} onEdit={(id, e) => openEdit('journal',   id, e)} />}
            </>
          )}
          {(!entries || flowsWithEntries.length === 0) && (
            <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
              No entries for this day
            </span>
          )}
          {/* Edit overlay */}
          {editEntry && (
            <EntryEditOverlay
              edit={editEntry}
              onSave={handleSaveEdit}
              onCancel={() => setEditEntry(null)}
            />
          )}
        </>
      )}
    </div>
  )

  // ── Middle col content ────────────────────────────────────────────────────

  const middleContent = (
    <>
      {flowsLoggedBefore.length > 0 && (
        <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--border-subtle)' }}>
          <EodMissingPrompts flowsWithEntries={flowsWithEntries} flowsLoggedBefore={flowsLoggedBefore} />
        </div>
      )}
      <SectionDivider label="Reflection" />
      {!canSign && (
        <div style={{
          background: 'var(--surface)', borderLeft: '3px solid var(--accent-amber)',
          borderRadius: '4px', padding: '8px 10px', marginBottom: '14px',
          fontFamily: 'DM Mono, monospace', fontSize: '10px',
          color: 'var(--accent-amber)', letterSpacing: '0.04em',
        }}>Set a day rating to enable Sign Off</div>
      )}
      {loading ? skeleton : <EodReflection state={reflection} onChange={setReflection} />}
    </>
  )

  // ── Right col content ─────────────────────────────────────────────────────

  const rightContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div>
        <EodRecurringTasks date={date} />
        <SectionDivider label="Memory Notes" />
        <MemoryNotesSection
          notes={notes} noteInput={noteInput}
          onNoteChange={setNoteInput} onAddNote={handleAddNote} savingNote={savingNote}
        />
      </div>
      <SignOffBtn
        canSign={canSign} saving={saving}
        showConfirm={showSignConfirm} isSigned={isSigned}
        onSignOff={handleSignOff}
      />
    </div>
  )

  // ── Sticky header ─────────────────────────────────────────────────────────

  const header = (
    <div style={{
      position: 'sticky', top: 0, zIndex: 10,
      background: 'var(--bg-base)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '0 24px', flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '60px', gap: '12px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px',
            flexShrink: 0, padding: '8px 0', minHeight: '44px',
          }}
        ><BackArrow /> Back</button>

        <h2 style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: '24px', fontWeight: 500,
          color: 'var(--text-primary)', margin: 0,
          flex: 1, textAlign: 'center', lineHeight: 1,
        }}>{formatFullDate(date)}</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {isSigned ? (
            <>
              <span style={{
                fontFamily: 'DM Mono, monospace', fontSize: '9px', color: 'var(--accent-grass)',
                border: '1px solid var(--accent-grass)', borderRadius: '4px',
                padding: '2px 6px', letterSpacing: '0.06em',
              }}>SIGNED</span>
              <button
                onClick={() => setShowReopenInput(v => !v)}
                style={{
                  background: 'transparent', border: '1px solid var(--border-emphasis)',
                  borderRadius: '6px', padding: '5px 10px',
                  fontFamily: 'DM Mono, monospace', fontSize: '10px',
                  color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '0.04em',
                }}
              >Reopen</button>
            </>
          ) : (
            // Desktop-only sign off in header (hidden on mobile via CSS)
            <button
              onClick={handleSignOff} disabled={!canSign || saving}
              className="eod-header-signoff"
              style={{
                background: canSign ? 'var(--accent-coral)' : 'var(--surface-elevated)',
                border: 'none', borderRadius: '6px', padding: '7px 14px',
                fontFamily: 'DM Mono, monospace', fontSize: '11px',
                color: canSign ? 'var(--text-primary)' : 'var(--text-tertiary)',
                cursor: canSign && !saving ? 'pointer' : 'not-allowed',
                letterSpacing: '0.06em', transition: 'all 0.15s ease',
              }}
            >{saving ? 'SAVING...' : showSignConfirm ? 'CONFIRM?' : 'SIGN OFF'}</button>
          )}
        </div>
      </div>

      {/* Reopen input */}
      {showReopenInput && (
        <div style={{ padding: '10px 0', display: 'flex', gap: '8px' }}>
          <input
            value={reopenReason} onChange={e => setReopenReason(e.target.value)}
            placeholder="Reason for reopening (required)"
            style={{
              flex: 1, background: 'var(--surface)', border: '1px solid var(--border-subtle)',
              borderRadius: '6px', padding: '7px 10px', fontFamily: 'DM Sans, sans-serif',
              fontSize: '13px', color: 'var(--text-primary)', outline: 'none',
            }}
          />
          <button
            onClick={handleReopen} disabled={!reopenReason.trim() || saving}
            style={{
              padding: '7px 12px',
              background: reopenReason.trim() ? 'var(--accent-coral)' : 'var(--surface-elevated)',
              border: 'none', borderRadius: '6px', fontFamily: 'DM Mono, monospace',
              fontSize: '10px', color: 'var(--text-primary)',
              cursor: reopenReason.trim() ? 'pointer' : 'not-allowed',
              opacity: reopenReason.trim() ? 1 : 0.5,
            }}
          >Confirm</button>
        </div>
      )}

      {/* Prev / Next */}
      <div style={{ display: 'flex', gap: '20px', paddingBottom: '10px', justifyContent: 'center' }}>
        <button onClick={() => onNavigate(shiftDate(date, -1))} style={navBtnStyle}>‹ Previous Day</button>
        {!isToday && hasNext && (
          <button onClick={() => onNavigate(shiftDate(date, 1))} style={navBtnStyle}>Next Day ›</button>
        )}
      </div>
    </div>
  )

  return (
    <>
      {showSuccess && <SuccessOverlay />}

      <div
        className="full-screen-overlay"
        style={{
          position: 'fixed', inset: 0, zIndex: 400,
          background: 'var(--bg-base)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {header}

        {/* Desktop: 3-col grid */}
        <div className="eod-desktop-body" style={{
          flex: 1, display: 'grid',
          gridTemplateColumns: '30% 1fr 30%',
          gap: '24px', padding: '24px',
          overflow: 'hidden', minHeight: 0,
        }}>
          <div className="eod-col" style={{ overflowY: 'auto', height: '100%', position: 'relative' }}>
            <ColHeader label="Entries Today" />
            {leftContent}
          </div>
          <div className="eod-col" style={{ overflowY: 'auto', height: '100%' }}>
            <ColHeader label="Did You..." />
            {middleContent}
          </div>
          <div className="eod-col" style={{ overflowY: 'auto', height: '100%' }}>
            <ColHeader label="Tasks & Notes" />
            {rightContent}
          </div>
        </div>

        {/* Mobile: 2-page swipeable */}
        <div
          className="eod-mobile-body"
          style={{ flex: 1, overflow: 'hidden', display: 'none', flexDirection: 'column' }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Page indicator */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '8px 0', flexShrink: 0 }}>
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'var(--text-tertiary)', letterSpacing: '0.04em' }}>
              PAGE {mobilePage + 1} OF 2 — {mobilePage === 0 ? 'ENTRIES & CHECK-IN' : 'REFLECTION & SIGN OFF'}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[0, 1].map(i => (
                <div key={i} onClick={() => setMobilePage(i as 0 | 1)} style={{
                  width: '8px', height: '8px', borderRadius: '50%', cursor: 'pointer',
                  background: mobilePage === i ? 'var(--accent-coral)' : 'var(--border-emphasis)',
                  transition: 'background 0.2s ease',
                }} />
              ))}
            </div>
          </div>

          {/* Pages wrapper */}
          <div style={{
            flex: 1, overflow: 'hidden', position: 'relative', minHeight: 0,
          }}>
            <div style={{
              display: 'flex', width: '200%', height: '100%',
              transform: `translateX(${mobilePage === 0 ? '0' : '-50%'})`,
              transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)',
            }}>
              {/* Page 1: Entries + Did You */}
              <div style={{ width: '50%', height: '100%', overflowY: 'auto', padding: '0 16px 24px', boxSizing: 'border-box' }}>
                <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <ColHeader label="Entries Today" />
                  {leftContent}
                </div>
                {flowsLoggedBefore.length > 0 && (
                  <div>
                    <ColHeader label="Did You..." />
                    <EodMissingPrompts flowsWithEntries={flowsWithEntries} flowsLoggedBefore={flowsLoggedBefore} />
                  </div>
                )}
              </div>

              {/* Page 2: Reflection + Tasks + Notes + Sign Off */}
              <div style={{ width: '50%', height: '100%', overflowY: 'auto', padding: '0 16px 24px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
                <ColHeader label="Reflection" />
                {!canSign && (
                  <div style={{
                    background: 'var(--surface)', borderLeft: '3px solid var(--accent-amber)',
                    borderRadius: '4px', padding: '8px 10px', marginBottom: '14px',
                    fontFamily: 'DM Mono, monospace', fontSize: '10px',
                    color: 'var(--accent-amber)', letterSpacing: '0.04em',
                  }}>Almost done — set a day rating</div>
                )}
                {loading ? skeleton : <EodReflection state={reflection} onChange={setReflection} />}
                <SectionDivider label="Daily Checklist" />
                <EodRecurringTasks date={date} />
                <SectionDivider label="Memory Notes" />
                <MemoryNotesSection
                  notes={notes} noteInput={noteInput}
                  onNoteChange={setNoteInput} onAddNote={handleAddNote} savingNote={savingNote}
                />
                {/* Mobile sign off button */}
                {!isSigned && (
                  <div style={{ marginTop: '24px', paddingBottom: '8px' }}>
                    <button
                      onClick={handleSignOff} disabled={!canSign || saving}
                      style={{
                        width: '100%', padding: '13px',
                        background: canSign ? 'var(--accent-coral)' : 'var(--surface-elevated)',
                        border: 'none', borderRadius: '8px',
                        fontFamily: 'DM Mono, monospace', fontSize: '13px',
                        color: canSign ? 'var(--text-primary)' : 'var(--text-tertiary)',
                        cursor: canSign && !saving ? 'pointer' : 'not-allowed',
                        letterSpacing: '0.08em',
                      }}
                    >{saving ? 'SAVING...' : showSignConfirm ? 'CONFIRM SIGN OFF?' : 'SIGN OFF'}</button>
                  </div>
                )}
              </div>
            </div>
          </div>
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
        .eod-col::-webkit-scrollbar { display: none; }
        .eod-col { scrollbar-width: none; }
        @media (max-width: 768px) {
          .eod-desktop-body { display: none !important; }
          .eod-mobile-body { display: flex !important; }
          .eod-header-signoff { display: none !important; }
        }
      `}</style>
    </>
  )
}

const navBtnStyle: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer',
  fontFamily: 'DM Mono, monospace', fontSize: '11px',
  color: 'var(--text-tertiary)', letterSpacing: '0.04em', padding: '2px 0',
}

'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getTodos, addTodo, completeTodo, getCompletedToday, type Todo } from '@/lib/supabase/todos'

// Flow color mapping
const FLOW_COLORS: Record<string, string> = {
  academic: '#3A8A8A',
  work:     '#3A5F8A',
  health:   '#B84A4A',
  sports:   '#C4753A',
  nutrition:'#B8A83A',
  reading:  '#8AAA5A',
  music:    '#3D6B45',
  projects: '#7A4A8A',
  people:   '#8A4A6A',
  money:    '#7A8AAA',
}

function flowColor(flow: string | null): string {
  if (!flow) return '#6B5540'
  return FLOW_COLORS[flow] ?? '#6B5540'
}

type TabKey = 'short_term' | 'long_term' | 'goals'

function dueDateStyle(due: string | null): { color: string; text: string } | null {
  if (!due) return null
  const today = new Date().toISOString().slice(0, 10)
  if (due < today) return { color: '#B84A4A', text: due }
  if (due === today) return { color: '#B8A83A', text: 'Today' }
  // Format nicely
  const d = new Date(due + 'T12:00:00')
  const text = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return { color: '#6B5540', text }
}

// Skeleton row
function SkeletonRow() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 0', borderLeft: '2px solid #3D2E1E', paddingLeft: '8px' }}>
      <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#2C2216', flexShrink: 0 }} />
      <div style={{ height: '10px', borderRadius: '4px', background: '#2C2216', flex: 1, maxWidth: '160px' }} />
    </div>
  )
}

interface TodoRowProps {
  todo: Todo
  onComplete: (id: string) => void
  fading: boolean
}

function TodoRow({ todo, onComplete, fading }: TodoRowProps) {
  const [expanded, setExpanded] = useState(false)
  const color = flowColor(todo.flow)
  const due = dueDateStyle(todo.due_date)

  return (
    <div
      onClick={() => setExpanded(v => !v)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        padding: '7px 8px',
        borderLeft: `2px solid ${color}`,
        cursor: 'pointer',
        borderRadius: '0 4px 4px 0',
        transition: fading
          ? 'opacity 0.3s ease'
          : 'transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s cubic-bezier(.34,1.56,.64,1)',
        opacity: fading ? 0 : 1,
        transform: expanded ? 'scale(1.02) translateY(-1px)' : 'scale(1) translateY(0)',
        boxShadow: expanded ? '0 8px 24px rgba(0,0,0,0.5)' : 'none',
        background: expanded ? 'rgba(255,255,255,0.03)' : 'transparent',
        userSelect: 'none',
      }}
    >
      {/* Checkbox */}
      <button
        onClick={e => { e.stopPropagation(); onComplete(todo.id) }}
        style={{
          width: '14px', height: '14px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
          border: `1.5px solid ${color}`,
          background: 'transparent',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.15s ease',
          padding: 0,
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = color + '33' }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
        aria-label="Complete task"
      />

      {/* Text */}
      <span style={{
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '0.75rem',
        color: '#C8B89A',
        flex: 1,
        lineHeight: 1.4,
        overflow: expanded ? 'visible' : 'hidden',
        textOverflow: expanded ? 'clip' : 'ellipsis',
        whiteSpace: expanded ? 'normal' : 'nowrap',
      }}>
        {todo.text}
      </span>

      {/* Due date */}
      {due && (
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.5625rem',
          color: due.color,
          flexShrink: 0,
          marginTop: '2px',
          letterSpacing: '0.03em',
        }}>
          {due.text}
        </span>
      )}
    </div>
  )
}

const FLOW_PILLS = [
  { key: 'academic', label: 'Academic', color: '#3A8A8A' },
  { key: 'work',     label: 'Work',     color: '#3A5F8A' },
  { key: null,       label: 'Life',     color: '#6B5540' },
]

export default function TodoWidget() {
  const [tab, setTab] = useState<TabKey>('short_term')
  const [todos, setTodos] = useState<Todo[]>([])
  const [completedToday, setCompletedToday] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [newFlow, setNewFlow] = useState<string | null>(null)
  const [newDue, setNewDue] = useState('')
  const [fadingIds, setFadingIds] = useState<Set<string>>(new Set())
  const [archiveOpen, setArchiveOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (adding) inputRef.current?.focus()
  }, [adding])

  async function loadTodos() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const [active, completed] = await Promise.all([
      getTodos(user.id),
      getCompletedToday(user.id),
    ])
    setTodos(active)
    setCompletedToday(completed)
    setLoading(false)
  }

  useEffect(() => { loadTodos() }, [])

  async function handleAdd() {
    if (!newText.trim()) { setAdding(false); return }
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const category = tab === 'long_term' ? 'long_term' : 'short_term'
    const todo = await addTodo(user.id, newText.trim(), newFlow, category, newDue || null)
    setTodos(prev => [...prev, todo])
    setNewText('')
    setNewFlow(null)
    setNewDue('')
    setAdding(false)
  }

  async function handleComplete(id: string) {
    // Start fade
    setFadingIds(prev => new Set(prev).add(id))
    // After fade delay, complete in DB and remove from list
    setTimeout(async () => {
      await completeTodo(id)
      setTodos(prev => prev.filter(t => t.id !== id))
      setFadingIds(prev => { const s = new Set(prev); s.delete(id); return s })
      // Refresh completed today
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const completed = await getCompletedToday(user.id)
        setCompletedToday(completed)
      }
    }, 1500)
  }

  const filtered = todos.filter(t =>
    tab === 'goals' ? false : t.category === tab
  )

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'short_term', label: 'NOW' },
    { key: 'long_term',  label: 'LATER' },
    { key: 'goals',      label: 'GOALS' },
  ]

  return (
    <div className="card" style={{
      padding: '14px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.625rem',
          color: '#6B5540',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
        }}>
          To-Do
        </span>
        <button
          onClick={() => setAdding(v => !v)}
          style={{
            width: '20px', height: '20px', borderRadius: '5px',
            border: '1px solid rgba(184,74,74,0.35)',
            background: 'rgba(184,74,74,0.1)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--accent-coral)',
            transition: 'background 0.15s ease, border-color 0.15s ease',
            padding: 0,
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(184,74,74,0.2)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(184,74,74,0.1)' }}
          aria-label="Add task"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <line x1="5" y1="1" x2="5" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="1" y1="5" x2="9" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '10px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.5625rem',
              letterSpacing: '0.08em',
              color: tab === t.key ? '#C8B89A' : '#55545A',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0 0 6px',
              borderBottom: tab === t.key ? '1px solid #6B5540' : '1px solid transparent',
              marginBottom: '-9px',
              transition: 'color 0.15s ease',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Inline add input */}
      {adding && (
        <div style={{ marginBottom: '8px', padding: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
          <input
            ref={inputRef}
            type="text"
            value={newText}
            onChange={e => setNewText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleAdd()
              if (e.key === 'Escape') { setAdding(false); setNewText('') }
            }}
            placeholder="Add a task..."
            style={{
              width: '100%', background: 'none', border: 'none', outline: 'none',
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem', color: '#C8B89A',
              marginBottom: '8px',
            }}
          />
          {/* Flow pills */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>
            {FLOW_PILLS.map(pill => (
              <button
                key={String(pill.key)}
                onClick={() => setNewFlow(newFlow === pill.key ? null : pill.key)}
                style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', letterSpacing: '0.06em',
                  padding: '2px 7px', borderRadius: '4px', cursor: 'pointer',
                  border: `1px solid ${pill.color}`,
                  background: newFlow === pill.key ? pill.color + '33' : 'transparent',
                  color: newFlow === pill.key ? pill.color : '#6B5540',
                  transition: 'background 0.1s ease, color 0.1s ease',
                }}
              >
                {pill.label}
              </button>
            ))}
          </div>
          {/* Due date */}
          <input
            type="date"
            value={newDue}
            onChange={e => setNewDue(e.target.value)}
            style={{
              background: 'none', border: '1px solid var(--border-subtle)', borderRadius: '4px',
              padding: '2px 6px', fontSize: '0.625rem',
              fontFamily: 'DM Mono, monospace', color: '#6B5540', outline: 'none', cursor: 'pointer',
            }}
          />
        </div>
      )}

      {/* List area */}
      <div style={{
        maxHeight: '200px',
        overflowY: 'auto',
        maskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)',
      }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <SkeletonRow /><SkeletonRow /><SkeletonRow />
          </div>
        ) : tab === 'goals' ? (
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem',
            color: '#55545A', fontStyle: 'italic', padding: '12px 0',
          }}>
            Coming soon
          </p>
        ) : filtered.length === 0 ? (
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem',
            color: '#55545A', fontStyle: 'italic', padding: '8px 0',
          }}>
            {tab === 'short_term' ? 'No active tasks' : 'No long-term tasks'}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {filtered.map(todo => (
              <TodoRow
                key={todo.id}
                todo={todo}
                onComplete={handleComplete}
                fading={fadingIds.has(todo.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Completed today / archive */}
      {(completedToday.length > 0 || !loading) && (
        <div style={{ marginTop: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '8px' }}>
          <button
            onClick={() => setArchiveOpen(v => !v)}
            style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', letterSpacing: '0.08em',
              color: '#55545A', background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              display: 'flex', alignItems: 'center', gap: '4px',
            }}
          >
            <span style={{ transition: 'transform 0.15s ease', display: 'inline-block', transform: archiveOpen ? 'rotate(90deg)' : 'rotate(0)' }}>›</span>
            Completed today ({completedToday.length})
          </button>
          {archiveOpen && completedToday.length > 0 && (
            <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {completedToday.map(todo => (
                <div key={todo.id} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '5px 8px', borderLeft: `2px solid ${flowColor(todo.flow)}`,
                  opacity: 0.4,
                }}>
                  {/* Filled checkbox */}
                  <div style={{
                    width: '14px', height: '14px', borderRadius: '50%', flexShrink: 0,
                    background: flowColor(todo.flow),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <polyline points="1.5,4 3,6 6.5,2" stroke="#1A1208" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span style={{
                    fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem', color: '#C8B89A',
                    textDecoration: 'line-through',
                  }}>
                    {todo.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

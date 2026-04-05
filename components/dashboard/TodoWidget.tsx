'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getTodos, addTodo, completeTodo, getCompletedToday, type Todo } from '@/lib/supabase/todos'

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

// Demo items shown when real list is empty (visualization aid)
const DEMO_TODOS: Todo[] = [
  {
    id: 'demo-1', user_id: '', text: 'Module 3 week 1 homework',
    flow: 'academic', category: 'short_term', due_date: null,
    completed: false, completed_at: null, created_at: '', sort_order: 0,
  },
  {
    id: 'demo-2', user_id: '', text: 'Book tickets for Italy',
    flow: null, category: 'long_term', due_date: null,
    completed: false, completed_at: null, created_at: '', sort_order: 1,
  },
]

type FilterKey = 'all' | 'short_term' | 'long_term'

function dueDateLabel(due: string | null): { color: string; text: string } | null {
  if (!due) return null
  const today = new Date().toISOString().slice(0, 10)
  if (due < today)   return { color: '#B84A4A', text: 'overdue' }
  if (due === today) return { color: '#B8A83A', text: 'today' }
  const d = new Date(due + 'T12:00:00')
  return { color: '#4A3C2A', text: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }
}

interface RowProps {
  todo: Todo
  onComplete: (id: string) => void
  fading: boolean
  isDemo?: boolean
}

function TodoRow({ todo, onComplete, fading, isDemo }: RowProps) {
  const [expanded, setExpanded] = useState(false)
  const color = flowColor(todo.flow)
  const isLater = todo.category === 'long_term'
  const due = dueDateLabel(todo.due_date)

  return (
    <div
      onClick={() => !isDemo && setExpanded(v => !v)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '7px',
        padding: '5px 6px 5px 8px',
        borderLeft: isLater
          ? `1.5px dashed ${color}55`
          : `1.5px solid ${color}`,
        borderRadius: '0 3px 3px 0',
        opacity: fading ? 0 : isLater ? 0.65 : 1,
        cursor: isDemo ? 'default' : 'pointer',
        transition: fading
          ? 'opacity 0.3s ease'
          : 'transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s cubic-bezier(.34,1.56,.64,1), opacity 0.2s ease',
        transform: expanded ? 'scale(1.02) translateY(-1px)' : undefined,
        boxShadow: expanded ? '0 6px 20px rgba(0,0,0,0.45)' : undefined,
        background: expanded ? 'rgba(255,255,255,0.03)' : undefined,
      }}
    >
      {/* Checkbox */}
      {!isDemo && (
        <button
          onClick={e => { e.stopPropagation(); onComplete(todo.id) }}
          style={{
            width: '13px', height: '13px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
            border: `1px solid ${isLater ? color + '55' : color + 'AA'}`,
            background: 'transparent', cursor: 'pointer', padding: 0,
            transition: 'background 0.15s ease, border-color 0.15s ease',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = color + '33'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = color
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = isLater ? color + '55' : color + 'AA'
          }}
          aria-label="Complete"
        />
      )}
      {isDemo && (
        <div style={{
          width: '13px', height: '13px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
          border: `1px solid ${isLater ? color + '44' : color + '88'}`,
        }} />
      )}

      {/* Text */}
      <span style={{
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '0.7rem',
        color: isLater ? '#8A7A6A' : '#C8B89A',
        flex: 1,
        lineHeight: 1.4,
        fontStyle: isLater ? 'italic' : 'normal',
        overflow: expanded ? 'visible' : 'hidden',
        textOverflow: expanded ? 'clip' : 'ellipsis',
        whiteSpace: expanded ? 'normal' : 'nowrap',
      }}>
        {todo.text}
      </span>

      {/* Due */}
      {due && (
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
          color: due.color, flexShrink: 0, marginTop: '3px', letterSpacing: '0.02em',
        }}>
          {due.text}
        </span>
      )}
    </div>
  )
}

const FLOW_PILLS = [
  { key: 'academic' as const, label: 'Academic', color: '#3A8A8A' },
  { key: 'work'     as const, label: 'Work',     color: '#3A5F8A' },
  { key: null,                label: 'Life',     color: '#6B5540' },
]

export default function TodoWidget() {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [todos, setTodos] = useState<Todo[]>([])
  const [completedToday, setCompletedToday] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [newFlow, setNewFlow] = useState<string | null>(null)
  const [newCategory, setNewCategory] = useState<'short_term' | 'long_term'>('short_term')
  const [newDue, setNewDue] = useState('')
  const [fadingIds, setFadingIds] = useState<Set<string>>(new Set())
  const [archiveOpen, setArchiveOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (adding) inputRef.current?.focus() }, [adding])

  async function load() {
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

  useEffect(() => { load() }, [])

  async function handleAdd() {
    if (!newText.trim()) { setAdding(false); return }
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const todo = await addTodo(user.id, newText.trim(), newFlow, newCategory, newDue || null)
    setTodos(prev => [...prev, todo])
    setNewText(''); setNewFlow(null); setNewDue(''); setAdding(false)
  }

  async function handleComplete(id: string) {
    setFadingIds(prev => new Set(prev).add(id))
    setTimeout(async () => {
      await completeTodo(id)
      setTodos(prev => prev.filter(t => t.id !== id))
      setFadingIds(prev => { const s = new Set(prev); s.delete(id); return s })
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setCompletedToday(await getCompletedToday(user.id))
    }, 1500)
  }

  const displayTodos = loading ? [] : todos.length === 0 ? DEMO_TODOS : todos
  const isDemo = todos.length === 0 && !loading

  const filtered = displayTodos.filter(t =>
    filter === 'all' ? true : t.category === filter
  )
  // Sort: short_term first, then long_term
  const sorted = [...filtered].sort((a, b) => {
    if (a.category === b.category) return 0
    return a.category === 'short_term' ? -1 : 1
  })

  return (
    <div style={{
      background: 'rgba(255,255,255,0.025)',
      border: '1px solid rgba(61,46,30,0.25)',
      borderRadius: '8px',
      padding: '12px 12px 10px',
    }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '9px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          color: '#4A3C2A', letterSpacing: '0.12em', textTransform: 'uppercase',
        }}>
          To-Do
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {/* Filters */}
          {(['all', 'short_term', 'long_term'] as FilterKey[]).map(f => {
            const label = f === 'all' ? 'All' : f === 'short_term' ? 'Now' : 'Later'
            const active = filter === f
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  padding: '2px 6px', borderRadius: '3px', cursor: 'pointer',
                  border: active ? '1px solid rgba(107,85,64,0.5)' : '1px solid transparent',
                  background: active ? 'rgba(107,85,64,0.12)' : 'transparent',
                  color: active ? '#C8B89A' : '#4A3C2A',
                  transition: 'all 0.1s ease',
                }}
              >
                {label}
              </button>
            )
          })}

          {/* Add button */}
          <button
            onClick={() => setAdding(v => !v)}
            style={{
              width: '18px', height: '18px', borderRadius: '4px',
              border: '1px solid rgba(184,74,74,0.3)',
              background: adding ? 'rgba(184,74,74,0.15)' : 'transparent',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#B84A4A', marginLeft: '2px', padding: 0,
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(184,74,74,0.15)' }}
            onMouseLeave={e => { if (!adding) (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
            aria-label="Add task"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
              <line x1="4" y1="1" x2="4" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="1" y1="4" x2="7" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Inline add */}
      {adding && (
        <div style={{
          marginBottom: '8px', padding: '8px',
          background: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(61,46,30,0.3)',
          borderRadius: '5px',
        }}>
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
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem', color: '#C8B89A',
              marginBottom: '7px',
            }}
          />
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>
            {/* Category */}
            {(['short_term', 'long_term'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setNewCategory(cat)}
                style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', letterSpacing: '0.06em',
                  padding: '2px 6px', borderRadius: '3px', cursor: 'pointer',
                  border: `1px solid ${newCategory === cat ? '#6B5540' : 'rgba(61,46,30,0.3)'}`,
                  background: newCategory === cat ? 'rgba(107,85,64,0.2)' : 'transparent',
                  color: newCategory === cat ? '#C8B89A' : '#4A3C2A',
                  transition: 'all 0.1s ease',
                }}
              >
                {cat === 'short_term' ? 'Now' : 'Later'}
              </button>
            ))}
            <div style={{ width: '1px', background: 'rgba(61,46,30,0.3)', margin: '0 2px' }} />
            {/* Flow */}
            {FLOW_PILLS.map(pill => (
              <button
                key={String(pill.key)}
                onClick={() => setNewFlow(newFlow === pill.key ? null : pill.key)}
                style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', letterSpacing: '0.06em',
                  padding: '2px 6px', borderRadius: '3px', cursor: 'pointer',
                  border: `1px solid ${newFlow === pill.key ? pill.color + 'AA' : 'rgba(61,46,30,0.3)'}`,
                  background: newFlow === pill.key ? pill.color + '22' : 'transparent',
                  color: newFlow === pill.key ? pill.color : '#4A3C2A',
                  transition: 'all 0.1s ease',
                }}
              >
                {pill.label}
              </button>
            ))}
          </div>
          <input
            type="date"
            value={newDue}
            onChange={e => setNewDue(e.target.value)}
            style={{
              background: 'none', border: '1px solid rgba(61,46,30,0.3)', borderRadius: '3px',
              padding: '2px 5px', fontSize: '0.5625rem',
              fontFamily: 'DM Mono, monospace', color: '#4A3C2A', outline: 'none', cursor: 'pointer',
            }}
          />
        </div>
      )}

      {/* Task list */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: '3px',
        maxHeight: '180px', overflowY: 'auto',
        maskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
      }}>
        {loading ? (
          // Skeleton
          [0,1,2].map(i => (
            <div key={i} style={{ display: 'flex', gap: '7px', padding: '5px 6px 5px 8px', borderLeft: '1.5px solid #2C1E10' }}>
              <div style={{ width: '13px', height: '13px', borderRadius: '50%', background: '#2A1E10', flexShrink: 0, marginTop: '2px' }} />
              <div style={{ height: '9px', borderRadius: '3px', background: '#2A1E10', width: `${60 + i * 20}%`, marginTop: '2px' }} />
            </div>
          ))
        ) : sorted.length === 0 ? (
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem', color: '#3D2E1E', fontStyle: 'italic', padding: '4px 0' }}>
            No tasks
          </p>
        ) : (
          sorted.map(todo => (
            <TodoRow
              key={todo.id}
              todo={todo}
              onComplete={handleComplete}
              fading={fadingIds.has(todo.id)}
              isDemo={isDemo}
            />
          ))
        )}
      </div>

      {/* Demo label */}
      {isDemo && (
        <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', color: '#3D2E1E', letterSpacing: '0.06em', marginTop: '8px' }}>
          example tasks — add yours with +
        </p>
      )}

      {/* Completed today */}
      {completedToday.length > 0 && (
        <div style={{ marginTop: '8px', borderTop: '1px solid rgba(61,46,30,0.2)', paddingTop: '6px' }}>
          <button
            onClick={() => setArchiveOpen(v => !v)}
            style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', letterSpacing: '0.06em',
              color: '#4A3C2A', background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              display: 'flex', alignItems: 'center', gap: '3px',
            }}
          >
            <span style={{ transition: 'transform 0.15s ease', display: 'inline-block', transform: archiveOpen ? 'rotate(90deg)' : 'rotate(0)' }}>›</span>
            Done today ({completedToday.length})
          </button>
          {archiveOpen && (
            <div style={{ marginTop: '5px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {completedToday.map(todo => (
                <div key={todo.id} style={{
                  display: 'flex', gap: '7px', padding: '4px 6px 4px 8px',
                  borderLeft: `1.5px solid ${flowColor(todo.flow)}55`, opacity: 0.4,
                }}>
                  <div style={{
                    width: '13px', height: '13px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
                    background: flowColor(todo.flow),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="7" height="7" viewBox="0 0 7 7" fill="none">
                      <polyline points="1,3.5 2.8,5.5 6,1.5" stroke="#1A1208" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem', color: '#C8B89A', textDecoration: 'line-through' }}>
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

// ── Goals stub — separate export for page layout ──────────────────────────────

export function GoalsStub() {
  return (
    <div style={{
      padding: '10px 12px',
      borderTop: '1px solid rgba(61,46,30,0.15)',
      marginTop: '2px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          color: '#4A3C2A', letterSpacing: '0.12em', textTransform: 'uppercase',
        }}>
          Goals
        </span>
      </div>
      {/* Example goal item */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: '7px',
        padding: '5px 6px 5px 8px',
        borderLeft: '1.5px solid #7A4A8A55',
        opacity: 0.5,
      }}>
        <div style={{
          width: '13px', height: '13px', borderRadius: '3px', flexShrink: 0, marginTop: '2px',
          border: '1px solid #7A4A8A88',
        }} />
        <span style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem',
          color: '#8A7A6A', fontStyle: 'italic', flex: 1,
        }}>
          Run 1 mile under 9 mins
        </span>
      </div>
      <p style={{
        fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
        color: '#3D2E1E', letterSpacing: '0.06em', marginTop: '8px',
      }}>
        Goals & bucket list — coming soon
      </p>
    </div>
  )
}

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

// 10 demo todos — replace when live data flows
const DEMO_TODOS: Todo[] = [
  { id: 'dt1',  user_id: '', text: 'Module 3 week 1 homework',                flow: 'academic', category: 'short_term', due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 0 },
  { id: 'dt2',  user_id: '', text: 'Submit MHA assignment by Friday',          flow: 'academic', category: 'short_term', due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 1 },
  { id: 'dt3',  user_id: '', text: 'Book tickets for Italy',                   flow: null,       category: 'long_term',  due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 2 },
  { id: 'dt4',  user_id: '', text: 'Email Dr. Martinez about office hours',    flow: 'academic', category: 'short_term', due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 3 },
  { id: 'dt5',  user_id: '', text: 'Review Q2 clinic performance report',      flow: 'work',     category: 'short_term', due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 4 },
  { id: 'dt6',  user_id: '', text: 'Schedule team meeting for Tuesday',        flow: 'work',     category: 'short_term', due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 5 },
  { id: 'dt7',  user_id: '', text: 'Pay car insurance renewal',                flow: null,       category: 'short_term', due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 6 },
  { id: 'dt8',  user_id: '', text: 'Research Supabase pricing tiers',          flow: 'work',     category: 'long_term',  due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 7 },
  { id: 'dt9',  user_id: '', text: 'Buy new running shoes',                    flow: null,       category: 'long_term',  due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 8 },
  { id: 'dt10', user_id: '', text: 'Call mom this weekend',                    flow: null,       category: 'short_term', due_date: null, completed: false, completed_at: null, created_at: '', sort_order: 9 },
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
  isDemo: boolean
}

function TodoRow({ todo, onComplete, fading, isDemo }: RowProps) {
  const color = flowColor(todo.flow)
  const isLater = todo.category === 'long_term'
  const due = dueDateLabel(todo.due_date)

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '7px',
        padding: '6px 8px 6px 10px',
        borderLeft: isLater
          ? `1.5px dashed ${color}55`
          : `1.5px solid ${color}`,
        borderRadius: '0 3px 3px 0',
        opacity: fading ? 0 : isLater ? 0.65 : 1,
        flexShrink: 0,
        transition: fading ? 'opacity 0.3s ease' : 'opacity 0.15s ease',
      }}
    >
      {/* Checkbox */}
      {!isDemo ? (
        <button
          onClick={() => onComplete(todo.id)}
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
      ) : (
        <div style={{
          width: '13px', height: '13px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
          border: `1px solid ${isLater ? color + '44' : color + '88'}`,
        }} />
      )}

      {/* Text */}
      <span style={{
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '0.8125rem',
        fontWeight: 500,
        color: isLater ? '#8A7A6A' : '#C8B89A',
        flex: 1,
        lineHeight: 1.3,
        fontStyle: isLater ? 'italic' : 'normal',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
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

export default function TodoWidget() {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [todos, setTodos] = useState<Todo[]>([])
  const [completedToday, setCompletedToday] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [newDue, setNewDue] = useState('')
  const [fadingIds, setFadingIds] = useState<Set<string>>(new Set())
  const inputRef = useRef<HTMLInputElement>(null)
  const widgetRef = useRef<HTMLDivElement>(null)

  useEffect(() => { if (adding) inputRef.current?.focus() }, [adding])

  useEffect(() => {
    if (!expanded) return
    function handleClick(e: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setExpanded(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [expanded])

  useEffect(() => {
    document.body.style.overflow = expanded ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [expanded])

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
    const todo = await addTodo(user.id, newText.trim(), null, 'short_term', newDue || null)
    setTodos(prev => [...prev, todo])
    setNewText(''); setNewDue(''); setAdding(false)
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
  const sorted = [...filtered].sort((a, b) => {
    if (a.category === b.category) return 0
    return a.category === 'short_term' ? -1 : 1
  })

  return (
    <>
      {/* Dim overlay */}
      {expanded && (
        <div
          onClick={() => setExpanded(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.72)',
            backdropFilter: 'blur(1.5px)',
            WebkitBackdropFilter: 'blur(1.5px)',
            zIndex: 40,
          }}
        />
      )}

      <div
        ref={widgetRef}
        style={{
          background: '#1E1508',
          border: '1px solid #2C2010',
          borderRadius: '8px',
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
          boxShadow: expanded
            ? '0 24px 60px rgba(0,0,0,0.7)'
            : 'inset 0 1px 0 rgba(200,184,154,0.04)',
          maxHeight: expanded ? undefined : '260px',
          overflow: expanded ? undefined : 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: expanded ? 'relative' : undefined,
          zIndex: expanded ? 50 : undefined,
          transform: expanded ? 'scale(1.02)' : 'scale(1)',
          transition: 'transform 0.25s cubic-bezier(.34,1.56,.64,1), box-shadow 0.25s cubic-bezier(.34,1.56,.64,1)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 10px 8px 12px',
          flexShrink: 0,
        }}>
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.6875rem',
            fontWeight: 600,
            color: '#55545A',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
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
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.5rem',
                    fontWeight: 500,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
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

        {/* Scroll container — fixed height, input lives inside here */}
        <div style={{
          height: expanded ? 'auto' : '160px',
          maxHeight: expanded ? '60vh' : undefined,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          maskImage: expanded ? undefined : 'linear-gradient(to bottom, black 80%, transparent 100%)',
          WebkitMaskImage: expanded ? undefined : 'linear-gradient(to bottom, black 80%, transparent 100%)',
        }}>
          {/* Inline add — first in scroll, doesn't push outer container */}
          {adding && (
            <div style={{
              padding: '8px 12px',
              background: 'rgba(255,255,255,0.02)',
              borderBottom: '1px solid #2C2010',
              flexShrink: 0,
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
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.8125rem', fontWeight: 500,
                  color: '#C8B89A', marginBottom: '6px',
                }}
              />
              <input
                type="date"
                value={newDue}
                onChange={e => setNewDue(e.target.value)}
                style={{
                  background: 'none', border: '1px solid #2C2010', borderRadius: '3px',
                  padding: '2px 5px', fontSize: '0.5625rem',
                  fontFamily: 'DM Mono, monospace', color: '#4A3C2A', outline: 'none', cursor: 'pointer',
                }}
              />
            </div>
          )}

          {/* Task list */}
          {loading ? (
            [0,1,2,3,4].map(i => (
              <div key={i} style={{ display: 'flex', gap: '7px', padding: '6px 8px 6px 10px', borderLeft: '1.5px solid #2C1E10', flexShrink: 0 }}>
                <div style={{ width: '13px', height: '13px', borderRadius: '50%', background: '#2A1E10', flexShrink: 0, marginTop: '2px' }} />
                <div style={{ height: '10px', borderRadius: '3px', background: '#2A1E10', width: `${50 + i * 10}%`, marginTop: '2px' }} />
              </div>
            ))
          ) : sorted.length === 0 ? (
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', color: '#3D2E1E', fontStyle: 'italic', padding: '8px 12px' }}>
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

          {/* Completed today — inside scroll when expanded */}
          {expanded && completedToday.length > 0 && (
            <div style={{ borderTop: '1px solid #2C2010', marginTop: '4px' }}>
              <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', color: '#4A3C2A', letterSpacing: '0.06em', padding: '6px 12px 4px' }}>
                DONE TODAY
              </p>
              {completedToday.map(todo => (
                <div key={todo.id} style={{
                  display: 'flex', gap: '7px', padding: '5px 8px 5px 10px',
                  borderLeft: `1.5px solid ${flowColor(todo.flow)}55`, opacity: 0.4, flexShrink: 0,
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
                  <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', fontWeight: 500, color: '#C8B89A', textDecoration: 'line-through' }}>
                    {todo.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer: demo label + see all */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '6px 10px 7px 12px',
          borderTop: '1px solid #2C2010',
          flexShrink: 0,
        }}>
          {isDemo && !loading ? (
            <span style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
              color: '#3D2E1E', letterSpacing: '0.05em',
            }}>
              example data
            </span>
          ) : (
            <span />
          )}
          <button
            onClick={() => setExpanded(v => !v)}
            style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
              color: '#6B5540', background: 'none', border: 'none',
              cursor: 'pointer', padding: 0, letterSpacing: '0.04em',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#6B5540' }}
          >
            {expanded ? 'Close ↑' : 'See all →'}
          </button>
        </div>
      </div>
    </>
  )
}

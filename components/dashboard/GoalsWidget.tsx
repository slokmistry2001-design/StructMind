'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getGoals, addGoal, type Goal } from '@/lib/supabase/goals'

const FLOW_COLORS: Record<string, string> = {
  academic: '#3A8A8A',
  work:     '#3A5F8A',
  health:   '#B84A4A',
  money:    '#7A8AAA',
  sports:   '#C4753A',
  nutrition:'#B8A83A',
  reading:  '#8AAA5A',
  music:    '#3D6B45',
  projects: '#7A4A8A',
  people:   '#8A4A6A',
}

function dotColor(flow: string | null): string {
  if (!flow) return '#4A3828'
  return FLOW_COLORS[flow] ?? '#4A3828'
}

// 10 demo goals — replace when live data flows
const DEMO_GOALS: Goal[] = [
  { id: 'dg1',  user_id: '', text: 'Run 1 mile under 9 mins',             flow: 'health',   current_best: '9min 50sec',       completed: false, created_at: '' },
  { id: 'dg2',  user_id: '', text: 'Read 50 books this year',             flow: 'reading',  current_best: '12 books',         completed: false, created_at: '' },
  { id: 'dg3',  user_id: '', text: 'Save $10,000 emergency fund',         flow: 'money',    current_best: '$3,200',           completed: false, created_at: '' },
  { id: 'dg4',  user_id: '', text: 'Get promoted to Regional Manager',    flow: 'work',     current_best: null,               completed: false, created_at: '' },
  { id: 'dg5',  user_id: '', text: 'Complete MHA degree',                 flow: 'academic', current_best: '2 semesters left', completed: false, created_at: '' },
  { id: 'dg6',  user_id: '', text: 'Travel to 10 countries',              flow: null,       current_best: '4 visited',        completed: false, created_at: '' },
  { id: 'dg7',  user_id: '', text: 'Bench press 225 lbs',                 flow: 'health',   current_best: '185 lbs',          completed: false, created_at: '' },
  { id: 'dg8',  user_id: '', text: 'Launch StructMind to 100 users',      flow: 'work',     current_best: null,               completed: false, created_at: '' },
  { id: 'dg9',  user_id: '', text: 'Learn conversational Spanish',        flow: 'academic', current_best: null,               completed: false, created_at: '' },
  { id: 'dg10', user_id: '', text: 'Run a half marathon',                 flow: 'health',   current_best: '10K completed',    completed: false, created_at: '' },
]

interface GoalRowProps {
  goal: Goal
  isDemo: boolean
}

function GoalRow({ goal, isDemo }: GoalRowProps) {
  const color = dotColor(goal.flow)
  return (
    <div style={{
      padding: '7px 10px 7px 12px',
      borderBottom: '1px solid #2C2010',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '8px',
      opacity: isDemo ? 0.6 : 1,
      flexShrink: 0,
    }}>
      <div style={{
        width: '5px', height: '5px', borderRadius: '50%',
        background: color, flexShrink: 0, marginTop: '6px',
      }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '0.8125rem',
          fontWeight: 500,
          color: '#C8B89A',
          lineHeight: 1.3,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {goal.text}
        </p>
        {goal.current_best && (
          <p style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.625rem',
            fontWeight: 400,
            color: '#8A7660',
            letterSpacing: '0.03em',
            marginTop: '2px',
          }}>
            Best: {goal.current_best}
          </p>
        )}
      </div>
    </div>
  )
}

export default function GoalsWidget() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [newBest, setNewBest] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const widgetRef = useRef<HTMLDivElement>(null)

  useEffect(() => { if (adding) inputRef.current?.focus() }, [adding])

  async function load() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }
    const data = await getGoals(user.id)
    setGoals(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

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

  async function handleAdd() {
    if (!newText.trim()) { setAdding(false); return }
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const goal = await addGoal(user.id, newText.trim(), null, newBest.trim() || null)
    setGoals(prev => [goal, ...prev])
    setNewText(''); setNewBest(''); setAdding(false)
  }

  const displayGoals = loading ? [] : goals.length === 0 ? DEMO_GOALS : goals
  const isDemo = goals.length === 0 && !loading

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
          background: '#1A1206',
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
            Goals
          </span>
          <button
            onClick={() => setAdding(v => !v)}
            style={{
              width: '18px', height: '18px', borderRadius: '4px',
              border: '1px solid rgba(156,74,50,0.3)',
              background: adding ? 'rgba(156,74,50,0.15)' : 'transparent',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--accent-coral)', padding: 0,
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(156,74,50,0.15)' }}
            onMouseLeave={e => { if (!adding) (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
            aria-label="Add goal"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
              <line x1="4" y1="1" x2="4" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="1" y1="4" x2="7" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Scroll container — fixed height, input lives inside here */}
        <div style={{
          height: expanded ? 'auto' : '160px',
          maxHeight: expanded ? '60vh' : undefined,
          overflowY: 'auto',
          maskImage: expanded ? undefined : 'linear-gradient(to bottom, black 80%, transparent 100%)',
          WebkitMaskImage: expanded ? undefined : 'linear-gradient(to bottom, black 80%, transparent 100%)',
        }}>
          {/* Inline add — first in scroll, doesn't push outer container */}
          {adding && (
            <div style={{
              margin: '0 0 2px',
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
                placeholder="Add a goal..."
                style={{
                  width: '100%', background: 'none', border: 'none', outline: 'none',
                  fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem',
                  fontWeight: 500, color: '#C8B89A', marginBottom: '6px',
                }}
              />
              <input
                type="text"
                value={newBest}
                onChange={e => setNewBest(e.target.value)}
                placeholder="Current best e.g. 9min 50sec"
                style={{
                  width: '100%', background: 'none', border: 'none', outline: 'none',
                  borderBottom: '1px solid #2C2010',
                  fontFamily: 'DM Mono, monospace', fontSize: '0.625rem', fontWeight: 400,
                  color: '#8A7660', letterSpacing: '0.03em', paddingBottom: '4px',
                }}
              />
            </div>
          )}

          {/* Goals list */}
          {loading ? (
            [0,1,2,3,4].map(i => (
              <div key={i} style={{ padding: '7px 10px 7px 12px', borderBottom: '1px solid #2C2010', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#2C2010', marginTop: '6px', flexShrink: 0 }} />
                <div style={{ height: '10px', borderRadius: '3px', background: '#2C2010', width: `${45 + i * 11}%`, marginTop: '2px' }} />
              </div>
            ))
          ) : displayGoals.length === 0 ? (
            <p style={{ padding: '10px 12px', fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', color: '#3D2E1E', fontStyle: 'italic' }}>
              No goals yet
            </p>
          ) : (
            displayGoals.map(goal => (
              <GoalRow key={goal.id} goal={goal} isDemo={isDemo} />
            ))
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

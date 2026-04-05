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

const DEMO_GOALS: Goal[] = [
  {
    id: 'demo-g1', user_id: '', text: 'Run 1 mile under 9 mins',
    flow: 'health', current_best: '9min 50sec',
    completed: false, created_at: '',
  },
]

const FLOW_PILLS = [
  { key: 'academic' as const, label: 'Academic', color: '#3A8A8A' },
  { key: 'work'     as const, label: 'Work',     color: '#3A5F8A' },
  { key: 'health'   as const, label: 'Health',   color: '#B84A4A' },
  { key: 'money'    as const, label: 'Money',     color: '#7A8AAA' },
  { key: null,                label: 'Life',      color: '#4A3828' },
]

const VISIBLE_COUNT = 5

interface GoalRowProps {
  goal: Goal
  isDemo?: boolean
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
      opacity: isDemo ? 0.55 : 1,
    }}>
      {/* Color dot */}
      <div style={{
        width: '5px', height: '5px', borderRadius: '50%',
        background: color, flexShrink: 0, marginTop: '5px',
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '0.6875rem',
          color: '#C8B89A',
          lineHeight: 1.35,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {goal.text}
        </p>
        {goal.current_best && (
          <p style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.5rem',
            color: '#55545A',
            letterSpacing: '0.04em',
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
  const [newFlow, setNewFlow] = useState<string | null>(null)
  const [newBest, setNewBest] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const widgetRef = useRef<HTMLDivElement>(null)

  useEffect(() => { if (adding) inputRef.current?.focus() }, [adding])

  async function load() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const data = await getGoals(user.id)
    setGoals(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // Close expanded on outside click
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

  // Lock body scroll when expanded
  useEffect(() => {
    document.body.style.overflow = expanded ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [expanded])

  async function handleAdd() {
    if (!newText.trim()) { setAdding(false); return }
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const goal = await addGoal(user.id, newText.trim(), newFlow, newBest.trim() || null)
    setGoals(prev => [goal, ...prev])
    setNewText(''); setNewFlow(null); setNewBest(''); setAdding(false)
  }

  const displayGoals = loading ? [] : goals.length === 0 ? DEMO_GOALS : goals
  const isDemo = goals.length === 0 && !loading
  const showExpand = displayGoals.length > VISIBLE_COUNT
  const visibleGoals = expanded ? displayGoals : displayGoals.slice(0, VISIBLE_COUNT)

  return (
    <>
      {/* Dim overlay when expanded */}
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
          display: 'flex',
          flexDirection: 'column',
          position: expanded ? 'relative' : undefined,
          zIndex: expanded ? 50 : undefined,
          transform: expanded ? 'scale(1.02)' : undefined,
          boxShadow: expanded ? '0 24px 60px rgba(0,0,0,0.7)' : undefined,
          transition: 'transform 0.25s cubic-bezier(.34,1.56,.64,1), box-shadow 0.25s cubic-bezier(.34,1.56,.64,1)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 10px 8px 12px',
        }}>
          <span style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
            color: '#55545A', letterSpacing: '0.12em', textTransform: 'uppercase',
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

        {/* Inline add */}
        {adding && (
          <div style={{
            margin: '0 8px 8px', padding: '8px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid #2C2010',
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
              placeholder="Add a goal..."
              style={{
                width: '100%', background: 'none', border: 'none', outline: 'none',
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.6875rem', color: '#C8B89A',
                marginBottom: '7px',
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
                fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', color: '#55545A',
                letterSpacing: '0.04em', paddingBottom: '6px', marginBottom: '6px',
              }}
            />
            <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
              {FLOW_PILLS.map(pill => (
                <button
                  key={String(pill.key)}
                  onClick={() => setNewFlow(newFlow === pill.key ? null : pill.key)}
                  style={{
                    fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', letterSpacing: '0.05em',
                    padding: '2px 5px', borderRadius: '3px', cursor: 'pointer',
                    border: `1px solid ${newFlow === pill.key ? pill.color + 'AA' : '#2C2010'}`,
                    background: newFlow === pill.key ? pill.color + '22' : 'transparent',
                    color: newFlow === pill.key ? pill.color : '#4A3828',
                    transition: 'all 0.1s ease',
                  }}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Goals list */}
        <div style={{
          flex: 1,
          overflowY: expanded ? 'auto' : 'hidden',
          maxHeight: expanded ? '60vh' : undefined,
        }}>
          {loading ? (
            [0,1,2].map(i => (
              <div key={i} style={{ padding: '7px 10px 7px 12px', borderBottom: '1px solid #2C2010', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#2C2010', marginTop: '5px', flexShrink: 0 }} />
                <div style={{ height: '9px', borderRadius: '3px', background: '#2C2010', width: `${50 + i * 18}%`, marginTop: '2px' }} />
              </div>
            ))
          ) : displayGoals.length === 0 ? (
            <p style={{ padding: '10px 12px', fontFamily: 'DM Sans, sans-serif', fontSize: '0.6875rem', color: '#3D2E1E', fontStyle: 'italic' }}>
              No goals yet
            </p>
          ) : (
            visibleGoals.map(goal => (
              <GoalRow key={goal.id} goal={goal} isDemo={isDemo} />
            ))
          )}
        </div>

        {/* Demo label */}
        {isDemo && !loading && (
          <p style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
            color: '#3D2E1E', letterSpacing: '0.06em',
            padding: '6px 12px 2px',
          }}>
            example — add yours with +
          </p>
        )}

        {/* Expand / collapse button */}
        {showExpand && (
          <button
            onClick={() => setExpanded(v => !v)}
            style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
              color: '#6B5540', background: 'none', border: 'none',
              cursor: 'pointer', padding: '8px',
              textAlign: 'center', width: '100%',
              letterSpacing: '0.05em',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#C8B89A' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#6B5540' }}
          >
            {expanded ? 'Show less ↑' : `Show more ↓`}
          </button>
        )}

        {/* Bottom padding when no expand button */}
        {!showExpand && <div style={{ height: '8px' }} />}
      </div>
    </>
  )
}

'use client'

import { useEffect, useState } from 'react'
import type { EodRecurringTask } from '@/lib/supabase/eod'

interface EodRecurringTasksProps {
  date: string
}

function SvgCheck({ checked, color }: { checked: boolean; color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ flexShrink: 0 }}>
      <rect x="1" y="1" width="16" height="16" rx="4"
        fill={checked ? color : 'transparent'}
        stroke={checked ? color : 'var(--border-emphasis)'}
        strokeWidth="1.5"
      />
      {checked && (
        <polyline points="4.5,9 7.5,12 13.5,6"
          stroke="var(--bg-base)" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

export default function EodRecurringTasks({ date: _date }: EodRecurringTasksProps) {
  const [tasks, setTasks] = useState<EodRecurringTask[]>([])
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [addInput, setAddInput] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetch('/api/eod/recurring-tasks')
      .then(r => r.json())
      .then((data: EodRecurringTask[]) => { setTasks(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function toggleCheck(id: string) {
    setChecked(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function handleAdd() {
    if (!addInput.trim()) return
    setAdding(true)
    try {
      const res = await fetch('/api/eod/recurring-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: addInput.trim() }),
      })
      if (res.ok) {
        const updated = await fetch('/api/eod/recurring-tasks').then(r => r.json())
        setTasks(updated)
        setAddInput('')
      }
    } finally {
      setAdding(false)
    }
  }

  const activeTasks = tasks.filter(t => t.is_active)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {loading ? (
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'var(--text-tertiary)' }}>
          Loading...
        </span>
      ) : activeTasks.length === 0 && !loading ? (
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
          No recurring tasks yet
        </span>
      ) : (
        activeTasks.map(task => {
          const done = checked.has(task.id)
          return (
            <div
              key={task.id}
              onClick={() => toggleCheck(task.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                cursor: 'pointer', padding: '2px 0',
              }}
            >
              <SvgCheck checked={done} color="var(--accent-grass)" />
              <span style={{
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '14px',
                color: done ? 'var(--text-secondary)' : 'var(--text-primary)',
                textDecoration: done ? 'line-through' : 'none',
                transition: 'all 0.15s ease',
              }}>
                {task.task}
              </span>
            </div>
          )
        })
      )}

      {/* Add task row */}
      <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
        <input
          value={addInput}
          onChange={e => setAddInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
          placeholder="Add to checklist..."
          style={{
            flex: 1,
            background: 'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '6px',
            padding: '7px 10px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            color: 'var(--text-primary)',
            outline: 'none',
          }}
        />
        <button
          onClick={handleAdd}
          disabled={adding || !addInput.trim()}
          style={{
            padding: '7px 12px',
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border-emphasis)',
            borderRadius: '6px',
            fontFamily: 'DM Mono, monospace',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            cursor: adding || !addInput.trim() ? 'not-allowed' : 'pointer',
            opacity: adding || !addInput.trim() ? 0.5 : 1,
          }}
        >
          +
        </button>
      </div>
    </div>
  )
}

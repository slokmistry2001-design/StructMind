'use client'

import { useState } from 'react'

export interface ReflectionState {
  rating: number | null
  mood: string | null
  wins: string[]
  blockers: string[]
  gratitude: string
  reflection: string
}

interface EodReflectionProps {
  state: ReflectionState
  onChange: (next: ReflectionState) => void
}

const MOODS = ['Great', 'Good', 'Neutral', 'Low', 'Rough'] as const
const RATING_LABELS: Record<number, string> = { 1: 'Rough', 2: 'Low', 3: 'Neutral', 4: 'Good', 5: 'Great' }

function ChipInput({
  items, onAdd, onRemove, placeholder, maxItems, accentColor,
}: {
  items: string[]
  onAdd: (v: string) => void
  onRemove: (i: number) => void
  placeholder: string
  maxItems: number
  accentColor: string
}) {
  const [input, setInput] = useState('')

  function commit() {
    const v = input.trim()
    if (!v || items.length >= maxItems) return
    onAdd(v)
    setInput('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Chips */}
      {items.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {items.map((item, i) => (
            <span key={i} style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              background: 'var(--surface-elevated)',
              borderLeft: `3px solid ${accentColor}`,
              borderRadius: '4px',
              padding: '4px 8px',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '12px',
              color: 'var(--text-primary)',
            }}>
              {item}
              <button
                onClick={() => onRemove(i)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-tertiary)', fontSize: '14px',
                  lineHeight: 1, padding: 0,
                }}
              >×</button>
            </span>
          ))}
        </div>
      )}
      {/* Input row */}
      {items.length < maxItems && (
        <div style={{ display: 'flex', gap: '6px' }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') commit() }}
            placeholder={placeholder}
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
            onClick={commit}
            disabled={!input.trim()}
            style={{
              padding: '7px 12px',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border-emphasis)',
              borderRadius: '6px',
              fontFamily: 'DM Mono, monospace',
              fontSize: '11px',
              color: 'var(--text-secondary)',
              cursor: input.trim() ? 'pointer' : 'not-allowed',
              opacity: input.trim() ? 1 : 0.5,
            }}
          >+</button>
        </div>
      )}
    </div>
  )
}

export default function EodReflection({ state, onChange }: EodReflectionProps) {
  const { rating, mood, wins, blockers, gratitude, reflection } = state

  const set = (patch: Partial<ReflectionState>) => onChange({ ...state, ...patch })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Day rating */}
      <div>
        <span style={labelStyle}>DAY RATING</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => set({ rating: rating === n ? null : n })}
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: (rating ?? 0) >= n ? 'var(--accent-amber)' : 'transparent',
                border: `1.5px solid ${(rating ?? 0) >= n ? 'var(--accent-amber)' : 'var(--border-emphasis)'}`,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              aria-label={`${n} star`}
            />
          ))}
          {rating && (
            <span style={{
              fontFamily: 'DM Mono, monospace', fontSize: '11px',
              color: 'var(--accent-amber)', letterSpacing: '0.04em', marginLeft: '4px',
            }}>
              {RATING_LABELS[rating]}
            </span>
          )}
        </div>
      </div>

      {/* Mood */}
      <div>
        <span style={labelStyle}>MOOD</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
          {MOODS.map(m => {
            const selected = mood === m.toLowerCase()
            return (
              <button
                key={m}
                onClick={() => set({ mood: selected ? null : m.toLowerCase() })}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  background: selected ? 'var(--surface-elevated)' : 'transparent',
                  border: `1px solid ${selected ? 'var(--accent-teal)' : 'var(--border-subtle)'}`,
                  color: selected ? 'var(--accent-teal)' : 'var(--text-secondary)',
                  fontFamily: 'DM Mono, monospace', fontSize: '11px',
                  letterSpacing: '0.04em', cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >{m}</button>
            )
          })}
        </div>
      </div>

      {/* Wins */}
      <div>
        <span style={labelStyle}>WINS</span>
        <div style={{ marginTop: '8px' }}>
          <ChipInput
            items={wins}
            onAdd={v => set({ wins: [...wins, v] })}
            onRemove={i => set({ wins: wins.filter((_, idx) => idx !== i) })}
            placeholder="Add a win..."
            maxItems={5}
            accentColor="var(--accent-grass)"
          />
        </div>
      </div>

      {/* Blockers */}
      <div>
        <span style={labelStyle}>BLOCKERS</span>
        <div style={{ marginTop: '8px' }}>
          <ChipInput
            items={blockers}
            onAdd={v => set({ blockers: [...blockers, v] })}
            onRemove={i => set({ blockers: blockers.filter((_, idx) => idx !== i) })}
            placeholder="Add a blocker..."
            maxItems={5}
            accentColor="var(--accent-coral)"
          />
        </div>
      </div>

      {/* Gratitude */}
      <div>
        <span style={labelStyle}>GRATITUDE</span>
        <input
          value={gratitude}
          onChange={e => set({ gratitude: e.target.value })}
          placeholder="What are you grateful for today?"
          style={{ ...textInputStyle, marginTop: '8px' }}
        />
      </div>

      {/* Reflection */}
      <div>
        <span style={labelStyle}>REFLECTION</span>
        <textarea
          value={reflection}
          onChange={e => set({ reflection: e.target.value })}
          placeholder="Anything else about today?"
          rows={3}
          style={{ ...textInputStyle, marginTop: '8px', resize: 'vertical', minHeight: '72px' }}
        />
      </div>
    </div>
  )
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'DM Mono, monospace',
  fontSize: '10px',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: 'var(--text-tertiary)',
  display: 'block',
}

const textInputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--surface)',
  border: '1px solid var(--border-subtle)',
  borderRadius: '6px',
  padding: '9px 11px',
  fontFamily: 'DM Sans, sans-serif',
  fontSize: '14px',
  color: 'var(--text-primary)',
  outline: 'none',
  boxSizing: 'border-box',
  display: 'block',
}

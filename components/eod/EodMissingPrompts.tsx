'use client'

import { useState } from 'react'

interface EodMissingPromptsProps {
  flowsWithEntries: string[]
  flowsLoggedBefore: string[]
}

const PROMPT_CONFIG: Record<string, { question: string; answers: string[] }> = {
  health:    { question: 'Work out today?',                answers: ['Yes — add entry', 'No', 'Rest day'] },
  nutrition: { question: 'Log any meals?',                 answers: ['Yes — add entry', 'No'] },
  reading:   { question: 'Read today?',                    answers: ['Yes — add entry', 'No'] },
  money:     { question: 'Spend anything?',                answers: ['Yes — add entry', 'No'] },
  academic:  { question: 'Study or do any coursework?',    answers: ['Yes — add entry', 'No'] },
  work:      { question: 'Any work today?',                answers: ['Yes — add entry', 'No'] },
}

export default function EodMissingPrompts({ flowsWithEntries, flowsLoggedBefore }: EodMissingPromptsProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [selected, setSelected] = useState<Record<string, string>>({})
  const [addEntryNote, setAddEntryNote] = useState<Set<string>>(new Set())

  const missing = Object.keys(PROMPT_CONFIG).filter(
    flow =>
      flowsLoggedBefore.includes(flow) &&
      !flowsWithEntries.includes(flow) &&
      !dismissed.has(flow)
  )

  if (missing.length === 0) return null

  function handleAnswer(flow: string, answer: string) {
    setSelected(prev => ({ ...prev, [flow]: answer }))
    if (answer === 'Yes — add entry') {
      setAddEntryNote(prev => new Set([...prev, flow]))
      // Dismiss after short delay to show the note
      setTimeout(() => setDismissed(prev => new Set([...prev, flow])), 2000)
    } else {
      setTimeout(() => setDismissed(prev => new Set([...prev, flow])), 300)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {missing.map(flow => {
        const cfg = PROMPT_CONFIG[flow]
        const sel = selected[flow]
        const showNote = addEntryNote.has(flow)

        return (
          <div key={flow} style={{
            background:
              'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),' +
              'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '8px',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}>
            <span style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '14px',
              color: 'var(--text-primary)',
            }}>
              {cfg.question}
            </span>

            {showNote ? (
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                color: 'var(--accent-amber)',
                letterSpacing: '0.04em',
              }}>
                Open Brain Dump to add {flow} entry
              </span>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {cfg.answers.map(answer => {
                  const isSelected = sel === answer
                  return (
                    <button
                      key={answer}
                      onClick={() => handleAnswer(flow, answer)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '5px',
                        background: isSelected ? 'var(--surface-elevated)' : 'transparent',
                        border: `1px solid ${isSelected ? 'var(--accent-coral)' : 'var(--border-subtle)'}`,
                        color: isSelected ? 'var(--accent-coral)' : 'var(--text-secondary)',
                        fontFamily: 'DM Mono, monospace',
                        fontSize: '10px',
                        letterSpacing: '0.04em',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {answer}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

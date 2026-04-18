'use client'

import { useState } from 'react'

interface EodMissingPromptsProps {
  flowsWithEntries: string[]
  flowsLoggedBefore: string[]
}

const PROMPT_CONFIG: Record<string, { question: string; answers: string[] }> = {
  health:    { question: 'Work out today?',             answers: ['Yes — add entry', 'No', 'Rest day'] },
  nutrition: { question: 'Log any meals?',              answers: ['Yes — add entry', 'No'] },
  reading:   { question: 'Read today?',                 answers: ['Yes — add entry', 'No'] },
  money:     { question: 'Spend anything?',             answers: ['Yes — add entry', 'No'] },
  academic:  { question: 'Study or do any coursework?', answers: ['Yes — add entry', 'No'] },
  work:      { question: 'Any work today?',             answers: ['Yes — add entry', 'No'] },
}

const FLOW_LABELS: Record<string, string> = {
  health: 'Health', nutrition: 'Nutrition', reading: 'Reading',
  money: 'Money', academic: 'Academic', work: 'Work',
}

export default function EodMissingPrompts({ flowsWithEntries, flowsLoggedBefore }: EodMissingPromptsProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [addEntryNote, setAddEntryNote] = useState<Set<string>>(new Set())

  const applicable = Object.keys(PROMPT_CONFIG).filter(
    flow => flowsLoggedBefore.includes(flow) && !flowsWithEntries.includes(flow)
  )

  const unanswered = applicable.filter(f => !dismissed.has(f) && !answers[f])

  if (applicable.length === 0) return null

  function handleAnswer(flow: string, answer: string) {
    setAnswers(prev => ({ ...prev, [flow]: answer }))
    if (answer === 'Yes — add entry') {
      setAddEntryNote(prev => new Set([...prev, flow]))
      setTimeout(() => setDismissed(prev => new Set([...prev, flow])), 2000)
    } else {
      setTimeout(() => setDismissed(prev => new Set([...prev, flow])), 300)
    }
  }

  function dismissAll() {
    unanswered.forEach(flow => {
      setAnswers(prev => ({ ...prev, [flow]: 'No' }))
    })
    setTimeout(() => {
      setDismissed(prev => new Set([...prev, ...unanswered]))
    }, 300)
  }

  const allDone = applicable.every(f => dismissed.has(f) || answers[f])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

      {/* No to all button */}
      {unanswered.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
          <button
            onClick={dismissAll}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontFamily: 'DM Mono, monospace', fontSize: '10px',
              color: 'var(--text-tertiary)', letterSpacing: '0.04em',
              padding: '2px 0',
            }}
          >No to all</button>
        </div>
      )}

      {allDone ? (
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '12px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
          All prompts answered
        </span>
      ) : (
        applicable.map(flow => {
          const cfg = PROMPT_CONFIG[flow]
          const answer = answers[flow]
          const isDismissed = dismissed.has(flow)
          if (isDismissed) return null

          // Answered but not yet dismissed — show collapsed line
          if (answer) {
            return (
              <div key={flow} style={{
                opacity: 0.5,
                paddingBottom: '10px',
                marginBottom: '10px',
                borderBottom: '1px solid var(--border-subtle)',
                fontFamily: 'DM Mono, monospace',
                fontSize: '10px',
                color: 'var(--text-tertiary)',
                letterSpacing: '0.03em',
              }}>
                {FLOW_LABELS[flow] ?? flow}: {answer}
                {addEntryNote.has(flow) && (
                  <span style={{ color: 'var(--accent-amber)', marginLeft: '8px' }}>
                    → Open Brain Dump to add entry
                  </span>
                )}
              </div>
            )
          }

          return (
            <div key={flow} style={{
              paddingBottom: '12px',
              marginBottom: '12px',
              borderBottom: '1px solid var(--border-subtle)',
            }}>
              <span style={{
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '13px',
                color: 'var(--text-primary)',
                display: 'block',
                marginBottom: '8px',
              }}>
                {cfg.question}
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {cfg.answers.map(a => (
                  <button
                    key={a}
                    onClick={() => handleAnswer(flow, a)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '5px',
                      background: 'transparent',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '10px',
                      letterSpacing: '0.04em',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--accent-coral)'
                      e.currentTarget.style.color = 'var(--accent-coral)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--border-subtle)'
                      e.currentTarget.style.color = 'var(--text-secondary)'
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

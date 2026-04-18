'use client'

import { useState } from 'react'

const TIPS = [
  {
    title: 'Voice works offline.',
    body: 'Brain Dump records first, processes when you\'re back online. Nothing is lost.',
  },
  {
    title: 'You can edit anything.',
    body: 'Tap any entry on a flow page to edit or delete it. Or fix it on the confirm screen before saving.',
  },
  {
    title: 'Brain Dump learns your words.',
    body: 'Weird gym terms, inside jokes, nicknames — add them in Settings once and we\'ll remember.',
  },
  {
    title: 'Streak = calendar days.',
    body: 'We check at midnight your time. Log at 11:59pm, you\'re good. Don\'t break the chain.',
  },
  {
    title: 'No data entry forms.',
    body: 'If you\'re ever about to open a form to add something, stop — use Brain Dump instead.',
  },
  {
    title: 'Gold star = EOD done.',
    body: 'Aim for a row of gold on the calendar. That\'s the real streak that matters.',
  },
]

const FAQ = [
  {
    q: 'What if I don\'t use voice?',
    a: 'Type into the Brain Dump box. Same result, no difference in how it\'s processed.',
  },
  {
    q: 'What happens if it routes something wrong?',
    a: 'Edit on the confirm screen before saving. After saving, find the entry on the flow page and edit or delete it.',
  },
  {
    q: 'Is my data private?',
    a: 'Your data is stored in your personal Supabase account. We don\'t sell or share it.',
  },
  {
    q: 'Does it work offline?',
    a: 'Voice recording yes. Saving requires a connection. We\'ll sync when you\'re back online.',
  },
  {
    q: 'Can I delete my data?',
    a: 'Yes — from the flow page, tap any entry to delete it. Account deletion coming in Settings.',
  },
  {
    q: 'Can I export my data?',
    a: 'Not yet. CSV export is on the roadmap.',
  },
  {
    q: 'Why don\'t you have X feature?',
    a: 'We\'re in beta. Tell us what you want — your feedback shapes what ships next.',
  },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: '1px solid var(--border-subtle)' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', textAlign: 'left',
          padding: '14px 0',
          background: 'none', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <span style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
          fontWeight: 500, color: 'var(--text-primary)',
        }}>
          {q}
        </span>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.875rem',
          color: 'var(--text-tertiary)', flexShrink: 0,
          transition: 'transform 0.2s ease',
          transform: open ? 'rotate(45deg)' : 'rotate(0deg)',
        }}>
          +
        </span>
      </button>
      {open && (
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem',
          color: 'var(--text-secondary)', lineHeight: 1.65,
          paddingBottom: '14px',
        }}>
          {a}
        </p>
      )}
    </div>
  )
}

export default function Tips() {
  return (
    <div>
      <h2 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
        fontWeight: 500, color: 'var(--text-primary)',
        lineHeight: 1.1, marginBottom: '36px',
      }}>
        Little things that help.
      </h2>

      {/* Tips grid */}
      <div style={{ marginBottom: '48px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '16px',
        }}>
          Quick tips
        </span>
        <div className="tips-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
          {TIPS.map(tip => (
            <div key={tip.title} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '16px 18px',
            }}>
              <p style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                fontWeight: 500, color: 'var(--text-primary)', marginBottom: '6px',
              }}>
                {tip.title}
              </p>
              <p style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                color: 'var(--text-secondary)', lineHeight: 1.6,
              }}>
                {tip.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div style={{ marginBottom: '48px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '8px',
        }}>
          FAQ
        </span>
        {FAQ.map(item => <FaqItem key={item.q} q={item.q} a={item.a} />)}
      </div>

      {/* Feedback CTA */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-emphasis)',
        borderRadius: '12px',
        padding: '24px 28px',
        display: 'flex', flexDirection: 'column', gap: '10px',
      }}>
        <h3 style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: '1.375rem', fontWeight: 500,
          color: 'var(--text-primary)',
        }}>
          Found a bug? Have a feature request?
        </h3>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem',
          color: 'var(--text-secondary)', lineHeight: 1.6,
        }}>
          We&apos;re actively building this. Your feedback shapes what ships next.
        </p>
        <a
          href="mailto:slokmistry2001@gmail.com?subject=StructMind Feedback"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            color: 'var(--accent-coral)',
            textDecoration: 'none',
            marginTop: '4px',
          }}
        >
          Send Feedback →
        </a>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .tips-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

'use client'

import Link from 'next/link'

function HowItWorksCard({
  n, title, body, icon,
}: {
  n: number; title: string; body: string; icon: React.ReactNode
}) {
  return (
    <div style={{
      flex: 1, minWidth: '200px',
      background: 'var(--surface)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '10px',
      padding: '20px',
      display: 'flex', flexDirection: 'column', gap: '12px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '50%',
          background: 'var(--accent-coral)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.625rem', color: '#fff', fontWeight: 600 }}>
            {n}
          </span>
        </div>
        <div style={{ opacity: 0.7 }}>{icon}</div>
      </div>
      <h3 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: '1.1875rem', fontWeight: 500,
        color: 'var(--text-primary)',
      }}>
        {title}
      </h3>
      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
        color: 'var(--text-secondary)', lineHeight: 1.65,
      }}>
        {body}
      </p>
    </div>
  )
}

export default function StartHere() {
  return (
    <div>
      {/* Hero */}
      <div style={{ marginBottom: '56px' }}>
        <h1 style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: 'clamp(2rem, 5vw, 3.25rem)',
          fontWeight: 500,
          color: 'var(--text-primary)',
          lineHeight: 1.05,
          marginBottom: '10px',
        }}>
          Hey — welcome to StructMind.
        </h1>
        <p style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '1.25rem',
          color: 'var(--text-tertiary)',
          lineHeight: 1.4,
        }}>
          From scramble to structure, one dump at a time.
        </p>
      </div>

      {/* What is this */}
      <div style={{ marginBottom: '56px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '16px',
        }}>
          What is this?
        </span>
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '10px',
          padding: '24px 28px',
        }}>
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: '1.0625rem',
            color: 'var(--text-secondary)', lineHeight: 1.75,
          }}>
            StructMind is your personal life tracker — but smarter. Instead of opening ten different
            apps to log your workout, meal, book, and expense, you just{' '}
            <strong style={{ color: 'var(--text-primary)' }}>talk</strong> or{' '}
            <strong style={{ color: 'var(--text-primary)' }}>type</strong> everything into one place
            called Brain Dump. We figure out what goes where.
          </p>
        </div>
      </div>

      {/* How it works — 3 col */}
      <div style={{ marginBottom: '64px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '16px',
        }}>
          How it works
        </span>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <HowItWorksCard
            n={1}
            title="You talk (or type)"
            body="Tell us about your day. 'Did legs for 45 min, had 3 eggs for breakfast, read 20 pages of Atomic Habits.' Whatever pops into your head."
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-coral)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="23"/>
                <line x1="8" y1="23" x2="16" y2="23"/>
              </svg>
            }
          />
          <HowItWorksCard
            n={2}
            title="We organize it"
            body="Our AI sorts what you said into the right category — health, nutrition, reading, whatever. You review it before it saves."
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-teal)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="17 1 21 5 17 9"/>
                <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                <polyline points="7 23 3 19 7 15"/>
                <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
              </svg>
            }
          />
          <HowItWorksCard
            n={3}
            title="Your life, visualized"
            body="See patterns over time. Track streaks. Spot what's working. Show up for yourself."
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-amber)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10"/>
                <line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6" y1="20" x2="6" y2="14"/>
                <line x1="2" y1="20" x2="22" y2="20"/>
              </svg>
            }
          />
        </div>
      </div>

      {/* CTA */}
      <Link
        href="/how-to-use?tab=brain-dump"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--surface)',
          border: '1px solid var(--accent-coral)',
          borderRadius: '12px',
          padding: '22px 28px',
          textDecoration: 'none',
          transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.15s ease',
          boxShadow: '0 0 0 0 rgba(196,97,74,0)',
        }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLAnchorElement
          el.style.transform = 'scale(1.015)'
          el.style.boxShadow = '0 0 24px rgba(196,97,74,0.2)'
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLAnchorElement
          el.style.transform = 'scale(1)'
          el.style.boxShadow = '0 0 0 0 rgba(196,97,74,0)'
        }}
      >
        <div>
          <p style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: '1.375rem', fontWeight: 500,
            color: 'var(--text-primary)', marginBottom: '4px',
          }}>
            Start with Brain Dump
          </p>
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
            color: 'var(--text-secondary)',
          }}>
            The fastest way to learn is to try it — takes 30 seconds
          </p>
        </div>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '1.25rem',
          color: 'var(--accent-coral)', flexShrink: 0, marginLeft: '16px',
        }}>
          →
        </span>
      </Link>
    </div>
  )
}

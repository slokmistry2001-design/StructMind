import ComponentPreview from '../ComponentPreview'
import FeatureCard from '../FeatureCard'

function EodPart({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
      <div style={{
        width: '32px', height: '32px', borderRadius: '50%',
        background: 'var(--accent-amber)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem', color: '#fff', fontWeight: 600 }}>{n}</span>
      </div>
      <div>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
          fontWeight: 500, color: 'var(--text-primary)', marginBottom: '4px',
        }}>
          {title}
        </p>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
          color: 'var(--text-secondary)', lineHeight: 1.65,
        }}>
          {body}
        </p>
      </div>
    </div>
  )
}

export default function EodSignoff() {
  return (
    <div>
      <h2 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
        fontWeight: 500, color: 'var(--text-primary)',
        lineHeight: 1.1, marginBottom: '8px',
      }}>
        End your day on purpose.
      </h2>
      <p style={{
        fontFamily: 'Caveat, cursive', fontSize: '1.125rem',
        color: 'var(--text-tertiary)', marginBottom: '28px',
      }}>
        Two minutes of closure that makes everything else worth it.
      </p>

      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: '1rem',
        color: 'var(--text-secondary)', lineHeight: 1.75,
        marginBottom: '32px',
      }}>
        Every night before bed, you do an EOD — End of Day — Sign-off. It&apos;s a quick review
        of what you logged today, how you felt, and anything you want to remember.
        Takes 2 minutes. Makes tomorrow make sense.
      </p>

      {/* Screenshot */}
      <div style={{ marginBottom: '40px' }}>
        <ComponentPreview
          src="/how-to-use/eod-panel.png"
          alt="EOD review screen"
          caption="EOD Sign-off — your nightly 2-minute ritual"
        />
      </div>

      {/* 3 parts */}
      <div style={{ marginBottom: '40px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '20px',
        }}>
          Three parts
        </span>

        <EodPart
          n={1}
          title="Review what you logged"
          body="We show everything you Brain Dumped today. You can add, edit, or delete any entry before signing off."
        />
        <EodPart
          n={2}
          title="Reflection"
          body="A few quick prompts: how was your mood, one win, one note. Takes 30 seconds."
        />
        <EodPart
          n={3}
          title="Sign off"
          body="Hit Sign Off. Your day gets a gold star on the activity calendar. Tomorrow starts clean."
        />
      </div>

      {/* Why it matters */}
      <FeatureCard title="Why it matters" accent="var(--accent-amber)">
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
          color: 'var(--text-secondary)', lineHeight: 1.65,
        }}>
          Most trackers just collect data. EOD Sign-off is what makes StructMind stick —
          it&apos;s the 2-minute ritual that turns tracking into reflection.
          The gold star on the calendar is the goal. Build the row.
        </p>
      </FeatureCard>
    </div>
  )
}

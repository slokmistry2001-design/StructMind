import ComponentPreview from '../ComponentPreview'
import FeatureCard from '../FeatureCard'

const EXAMPLE_PHRASES = [
  'Did 30 min treadmill, felt good',
  'Read 15 pages of the new Murakami',
  'Lunch was chicken wrap, maybe 600 cal',
  'Mom called, caught up for an hour',
  'Spent $42 at Target on groceries',
  'Remember to submit MHA assignment Friday',
]

function StepBlock({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
      <div style={{
        width: '32px', height: '32px', borderRadius: '50%',
        background: 'var(--accent-coral)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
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

export default function BrainDump() {
  return (
    <div>
      <h2 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
        fontWeight: 500, color: 'var(--text-primary)',
        lineHeight: 1.1, marginBottom: '12px',
      }}>
        This is the main thing. Everything starts here.
      </h2>

      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: '1rem',
        color: 'var(--text-secondary)', lineHeight: 1.75,
        marginBottom: '10px',
      }}>
        Click the coral Brain Dump button on your dashboard. A popup opens. Hit the microphone
        and just talk — about anything. Your workout, what you ate, a book you started, a person
        you met, money you spent.
      </p>
      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: '1rem',
        color: 'var(--text-secondary)', lineHeight: 1.75,
        marginBottom: '32px',
      }}>
        When you&apos;re done, we show you what we heard, broken into cards. You tap through each
        card, make small corrections if needed, and hit Save. That&apos;s it. Everything gets filed
        to the right flow automatically.
      </p>

      {/* Screenshot */}
      <div style={{ marginBottom: '40px' }}>
        <ComponentPreview
          src="/how-to-use/brain-dump-modal.png"
          alt="Brain Dump modal open"
          caption="The Brain Dump modal — voice or text, your choice"
        />
      </div>

      {/* 3-step walkthrough */}
      <div style={{ marginBottom: '40px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '20px',
        }}>
          Step by step
        </span>
        <StepBlock
          n={1}
          title="Open Brain Dump"
          body="Coral button on your dashboard, or press the floating mic anywhere in the app. Works on mobile too."
        />
        <StepBlock
          n={2}
          title="Talk or type"
          body="Ramble. Seriously. 'Just got back from basketball, drank three waters, spent $12 on lunch, still need to email Mom.' We handle the mess."
        />
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '14px' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: 'var(--accent-coral)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem', color: '#fff', fontWeight: 600 }}>3</span>
            </div>
            <div>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Confirm your entries
              </p>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                We show you each thing we heard as its own little card. Tap a card, fix anything wrong, hit save. Done.
              </p>
            </div>
          </div>
          <ComponentPreview
            src="/how-to-use/confirm-screen.png"
            alt="Brain Dump confirm screen"
            caption="Each entry becomes a card — review, edit, then confirm"
            aspectRatio="4/3"
          />
        </div>
      </div>

      {/* Example phrases grid */}
      <div style={{ marginBottom: '40px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '14px',
        }}>
          What can I Brain Dump?
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {EXAMPLE_PHRASES.map(phrase => (
            <span key={phrase} style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
              letterSpacing: '0.03em',
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '6px',
              padding: '7px 12px',
              color: 'var(--text-secondary)',
            }}>
              <span style={{ color: 'var(--accent-coral)' }}>&ldquo;</span>
              {phrase}
              <span style={{ color: 'var(--accent-coral)' }}>&rdquo;</span>
            </span>
          ))}
        </div>
      </div>

      {/* Pro tip */}
      <FeatureCard title="Pro tip" accent="var(--accent-amber)">
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
          color: 'var(--text-secondary)', lineHeight: 1.65,
        }}>
          Talk like you&apos;d tell a friend. You don&apos;t need to say &ldquo;log a workout&rdquo;
          — just say &ldquo;did legs today, went hard.&rdquo; We figure it out.
        </p>
      </FeatureCard>
    </div>
  )
}

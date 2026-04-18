import Link from 'next/link'

const FLOWS = [
  { name: 'Health',    key: 'health',    accent: '#B84A4A', desc: 'Workouts, gym sessions, training.',             example: '"Did 45 min legs, heavy today"' },
  { name: 'Sports',   key: 'sports',    accent: '#C4753A', desc: 'Basketball, cricket, soccer — play sessions.',  example: '"Played pickup for an hour"' },
  { name: 'Nutrition',key: 'nutrition', accent: '#B8A83A', desc: 'Meals, calories, protein, water.',              example: '"Chicken bowl, maybe 550 cal, 40g protein"' },
  { name: 'Reading',  key: 'reading',   accent: '#8AAA5A', desc: 'Books you\'re reading, finished, want to read.',example: '"Started Atomic Habits, read 30 pages"' },
  { name: 'Music',    key: 'music',     accent: '#3D6B45', desc: 'Songs on repeat, new finds, moods.',            example: '"Can\'t stop playing the new Tame Impala"' },
  { name: 'Academic', key: 'academic',  accent: '#3A8A8A', desc: 'Classes, assignments, study sessions.',         example: '"Finished HSA 502 case study draft"' },
  { name: 'Work',     key: 'work',      accent: '#3A5F8A', desc: 'Wins, blockers, daily log.',                    example: '"Big win today — closed the Rowlett issue"' },
  { name: 'Projects', key: 'projects',  accent: '#7A4A8A', desc: 'Side projects, milestones, build progress.',   example: '"Shipped the nutrition flow tonight"' },
  { name: 'People',   key: 'people',    accent: '#8A4A6A', desc: 'People in your life, interactions.',            example: '"Caught up with Mom for an hour"' },
  { name: 'Money',    key: 'money',     accent: '#7A8AAA', desc: 'Expenses, spending by category.',              example: '"Spent $42 at Target on groceries"' },
]

export default function Flows() {
  return (
    <div>
      <h2 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
        fontWeight: 500, color: 'var(--text-primary)',
        lineHeight: 1.1, marginBottom: '8px',
      }}>
        10 areas of your life. Tracked without thinking.
      </h2>
      <p style={{
        fontFamily: 'Caveat, cursive', fontSize: '1.125rem',
        color: 'var(--text-tertiary)', marginBottom: '36px',
      }}>
        You don&apos;t pick a flow when you Brain Dump. We route it automatically.
      </p>

      <div className="flows-doc-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '10px',
        marginBottom: '36px',
      }}>
        {FLOWS.map(flow => (
          <div key={flow.key} style={{
            background: `
              repeating-linear-gradient(
                0deg,
                rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
                rgba(200,184,154,0.016) 3px, rgba(200,184,154,0.016) 4px
              ),
              var(--surface)
            `,
            border: '1px solid var(--border-subtle)',
            borderLeft: `3px solid ${flow.accent}`,
            borderRadius: '10px',
            padding: '16px 18px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
          }}>
            {/* Name + link */}
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '6px' }}>
              <h3 style={{
                fontFamily: 'Cormorant Garamond, Georgia, serif',
                fontSize: '1.125rem', fontWeight: 500,
                color: flow.accent,
              }}>
                {flow.name}
              </h3>
              <Link
                href={`/flow/${flow.key}`}
                style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.475rem',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: 'var(--text-tertiary)', textDecoration: 'none',
                  border: '1px solid var(--border-subtle)', borderRadius: '4px',
                  padding: '2px 6px',
                }}
              >
                Open →
              </Link>
            </div>

            {/* Description */}
            <p style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem',
              color: 'var(--text-secondary)', lineHeight: 1.5,
              marginBottom: '10px',
            }}>
              {flow.desc}
            </p>

            {/* Example phrase */}
            <div style={{
              background: 'var(--bg-base)', borderRadius: '5px',
              padding: '7px 10px',
              border: '1px solid var(--border-subtle)',
            }}>
              <p style={{
                fontFamily: 'DM Mono, monospace', fontSize: '0.625rem',
                color: 'var(--text-tertiary)', letterSpacing: '0.03em',
                lineHeight: 1.5,
              }}>
                {flow.example}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Heads up callout */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--accent-amber)',
        borderRadius: '10px',
        padding: '16px 20px',
      }}>
        <p style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
          letterSpacing: '0.1em', textTransform: 'uppercase',
          color: 'var(--accent-amber)', marginBottom: '6px',
        }}>
          Heads up
        </p>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem',
          color: 'var(--text-secondary)', lineHeight: 1.65,
        }}>
          Money tracking works with manual entries for now. Financial app integration
          (Plaid-style) is coming in a future update.
        </p>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .flows-doc-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

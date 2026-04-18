import ComponentPreview from '../ComponentPreview'
import FeatureCard from '../FeatureCard'

const SETTINGS = [
  { label: 'Units',                desc: 'Kilograms or pounds, kilometers or miles.' },
  { label: 'Calorie goal',         desc: 'Your daily target — powers the Nutrition Flow progress bars.' },
  { label: 'Protein goal',         desc: 'Your daily protein target in grams.' },
  { label: 'Body stats',           desc: 'Height, weight, age, gender — used for estimates like calories burned.' },
  { label: 'Personal corrections', desc: 'Words Whisper keeps mishearing. Added manually or learned automatically when you fix a Brain Dump.' },
]

export default function SettingsSection() {
  return (
    <div>
      <h2 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
        fontWeight: 500, color: 'var(--text-primary)',
        lineHeight: 1.1, marginBottom: '28px',
      }}>
        Make it yours.
      </h2>

      {/* Screenshot */}
      <div style={{ marginBottom: '36px' }}>
        <ComponentPreview
          src="/how-to-use/settings-page.png"
          alt="Settings page"
          caption="Settings — units, goals, body stats, corrections"
        />
      </div>

      {/* What you can set */}
      <div style={{ marginBottom: '36px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', display: 'block', marginBottom: '16px',
        }}>
          What you can set
        </span>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {SETTINGS.map(({ label, desc }) => (
            <div key={label} style={{
              display: 'flex', gap: '14px',
              padding: '13px 0',
              borderBottom: '1px solid var(--border-subtle)',
            }}>
              <span style={{
                fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                letterSpacing: '0.06em', textTransform: 'uppercase',
                color: 'var(--accent-teal)', width: '120px', flexShrink: 0,
                paddingTop: '2px',
              }}>
                {label}
              </span>
              <p style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem',
                color: 'var(--text-secondary)', lineHeight: 1.6,
              }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      <FeatureCard title="You don't have to fill in anything" accent="var(--accent-teal)">
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
          color: 'var(--text-secondary)', lineHeight: 1.65,
        }}>
          The app works fine with empty settings. But filling in your calorie and protein goals
          makes the Nutrition Flow progress bars actually mean something — instead of defaulting
          to generic targets.
        </p>
      </FeatureCard>
    </div>
  )
}

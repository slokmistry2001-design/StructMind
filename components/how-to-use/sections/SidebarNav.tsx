import ComponentPreview from '../ComponentPreview'

const CALLOUTS = [
  { n: 1, label: 'Logo + tagline',  desc: 'Always returns you to the dashboard when clicked.' },
  { n: 2, label: 'Dashboard',       desc: 'Home base — the main screen with all widgets.' },
  { n: 3, label: 'Flows',           desc: 'Expandable list of all 10 flows. Click any for its deep-dive page.' },
  { n: 4, label: 'How to Use',      desc: "You're here right now." },
  { n: 5, label: 'Settings',        desc: 'Preferences, profile, units (kg/lbs), goals.' },
  { n: 6, label: 'User avatar',     desc: 'Bottom of sidebar — click for logout and account options.' },
]

export default function SidebarNav() {
  return (
    <div>
      <h2 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
        fontWeight: 500, color: 'var(--text-primary)',
        lineHeight: 1.1, marginBottom: '28px',
      }}>
        Here&apos;s what everything in the sidebar does.
      </h2>

      {/* Screenshot */}
      <div style={{ marginBottom: '36px' }}>
        <ComponentPreview
          src="/how-to-use/sidebar-full.png"
          alt="StructMind sidebar"
          caption="The sidebar — navigation, flows, and account"
          aspectRatio="9/16"
        />
      </div>

      {/* Callout list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
        {CALLOUTS.map(({ n, label, desc }) => (
          <div key={n} style={{
            display: 'flex', gap: '16px', alignItems: 'baseline',
            padding: '14px 0',
            borderBottom: '1px solid var(--border-subtle)',
          }}>
            <div style={{
              width: '22px', height: '22px', borderRadius: '50%',
              background: 'var(--accent-coral)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, marginTop: '1px',
            }}>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', color: '#fff', fontWeight: 600 }}>{n}</span>
            </div>
            <div>
              <span style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
                fontWeight: 500, color: 'var(--text-primary)',
                display: 'block', marginBottom: '3px',
              }}>
                {label}
              </span>
              <p style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                color: 'var(--text-secondary)', lineHeight: 1.55,
              }}>
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

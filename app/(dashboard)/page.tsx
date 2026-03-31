import { createClient } from '@/lib/supabase/server'

const FLOWS = [
  { name: 'Health',    path: '/flow/health',    icon: '❤️',  accent: '#C4614A' },
  { name: 'Sports',    path: '/flow/sports',    icon: '🏀',  accent: '#B8893A' },
  { name: 'Nutrition', path: '/flow/nutrition', icon: '🥗',  accent: '#3D9E8C' },
  { name: 'Reading',   path: '/flow/reading',   icon: '📚',  accent: '#4BA8B8' },
  { name: 'Music',     path: '/flow/music',     icon: '🎵',  accent: '#8B6DB8' },
  { name: 'Academic',  path: '/flow/academic',  icon: '🎓',  accent: '#4BA8B8' },
  { name: 'Work',      path: '/flow/work',      icon: '💼',  accent: '#8A8990' },
  { name: 'Projects',  path: '/flow/projects',  icon: '🚀',  accent: '#C4614A' },
  { name: 'People',    path: '/flow/people',    icon: '👥',  accent: '#3D9E8C' },
  { name: 'Money',     path: '/flow/money',     icon: '💰',  accent: '#6A9E52' },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const displayName = user?.user_metadata?.full_name?.split(' ')[0] || 'there'

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div style={{ maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginBottom: '4px' }}>
          {today}
        </p>
        <h1
          style={{
            color: 'var(--text-primary)',
            fontSize: '1.625rem',
            fontWeight: 500,
            marginBottom: '8px',
          }}
        >
          Hey {displayName} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Ready to structure your day?
        </p>
      </div>

      {/* Brain Dump CTA */}
      <div
        className="card"
        style={{
          marginBottom: '32px',
          borderColor: 'var(--border-emphasis)',
          background: 'var(--surface-elevated)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <p
              style={{
                color: 'var(--text-primary)',
                fontWeight: 500,
                marginBottom: '4px',
              }}
            >
              Brain Dump
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Type anything — AI routes it to the right Flows automatically.
            </p>
          </div>
          <button
            className="btn-primary"
            style={{ width: 'auto', minWidth: '140px' }}
            disabled
          >
            Coming soon
          </button>
        </div>
      </div>

      {/* Today's Summary */}
      <div style={{ marginBottom: '24px' }}>
        <h2
          style={{
            color: 'var(--text-secondary)',
            fontSize: '0.6875rem',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '12px',
          }}
        >
          Today&apos;s Summary
        </h2>
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100px',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '1.5rem', opacity: 0.4 }}>📊</span>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>
            No entries yet today
          </p>
        </div>
      </div>

      {/* Flows grid */}
      <div>
        <h2
          style={{
            color: 'var(--text-secondary)',
            fontSize: '0.6875rem',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '12px',
          }}
        >
          All Flows
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
            gap: 'var(--gap-cards)',
          }}
        >
          {FLOWS.map((flow) => (
            <a
              key={flow.path}
              href={flow.path}
              style={{ textDecoration: 'none' }}
            >
              <div
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-emphasis)'
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-subtle)'
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    background: `${flow.accent}20`,
                    border: `1px solid ${flow.accent}40`,
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                  }}
                >
                  {flow.icon}
                </div>
                <p style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.9375rem' }}>
                  {flow.name}
                </p>
                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
                  No entries
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

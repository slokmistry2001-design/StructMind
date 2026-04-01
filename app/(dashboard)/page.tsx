import { createClient } from '@/lib/supabase/server'
import { FLOW_ICONS, IconChart, IconPencil } from '@/components/ui/Icons'

const FLOWS = [
  { name: 'Health',    path: '/flow/health',    key: 'health',    accent: '#C4614A' },
  { name: 'Sports',    path: '/flow/sports',    key: 'sports',    accent: '#B8893A' },
  { name: 'Nutrition', path: '/flow/nutrition', key: 'nutrition', accent: '#3D9E8C' },
  { name: 'Reading',   path: '/flow/reading',   key: 'reading',   accent: '#4BA8B8' },
  { name: 'Music',     path: '/flow/music',     key: 'music',     accent: '#8B6DB8' },
  { name: 'Academic',  path: '/flow/academic',  key: 'academic',  accent: '#4BA8B8' },
  { name: 'Work',      path: '/flow/work',      key: 'work',      accent: '#8A8990' },
  { name: 'Projects',  path: '/flow/projects',  key: 'projects',  accent: '#C4614A' },
  { name: 'People',    path: '/flow/people',    key: 'people',    accent: '#3D9E8C' },
  { name: 'Money',     path: '/flow/money',     key: 'money',     accent: '#6A9E52' },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const fullName = user?.user_metadata?.full_name || ''
  const firstName = fullName.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div style={{ maxWidth: '1100px' }}>

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <p className="mono" style={{ color: 'var(--text-tertiary)', marginBottom: '6px' }}>
          {today}
        </p>
        <h1
          style={{
            color: 'var(--text-primary)',
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            fontWeight: 500,
            marginBottom: '4px',
          }}
        >
          Hey {firstName}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Ready to structure your day?
        </p>
      </div>

      {/* Brain Dump CTA */}
      <div
        className="card-elevated"
        style={{ marginBottom: '24px' }}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                background: 'rgba(196,97,74,0.12)',
                border: '1px solid rgba(196,97,74,0.25)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <IconPencil size={16} color="var(--accent-coral)" />
            </div>
            <div>
              <p style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.9375rem', marginBottom: '2px' }}>
                Brain Dump
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                Type anything — AI routes it to the right Flows.
              </p>
            </div>
          </div>
          <button
            className="btn-primary"
            style={{ width: 'auto', minWidth: '120px' }}
            disabled
          >
            Coming soon
          </button>
        </div>
      </div>

      {/* Today's Summary */}
      <div style={{ marginBottom: '20px' }}>
        <p className="section-label" style={{ marginBottom: '10px' }}>Today&apos;s Summary</p>
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '88px',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <IconChart size={22} color="var(--text-tertiary)" />
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            No entries yet today
          </p>
        </div>
      </div>

      {/* Flows grid */}
      <div>
        <p className="section-label" style={{ marginBottom: '10px' }}>All Flows</p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 'var(--gap-cards)',
          }}
          className="flows-grid"
        >
          {FLOWS.map((flow) => {
            const Icon = FLOW_ICONS[flow.key]
            return (
              <a
                key={flow.path}
                href={flow.path}
                style={{ textDecoration: 'none' }}
              >
                <div
                  className="card flow-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      background: `${flow.accent}18`,
                      border: `1px solid ${flow.accent}35`,
                      borderRadius: '7px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={15} color={flow.accent} />
                  </div>
                  <div>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.875rem', marginBottom: '2px' }}>
                      {flow.name}
                    </p>
                    <p className="mono" style={{ color: 'var(--text-tertiary)', fontSize: '0.6875rem' }}>
                      No entries
                    </p>
                  </div>
                </div>
              </a>
            )
          })}
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .flows-grid { grid-template-columns: repeat(5, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .flows-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  )
}

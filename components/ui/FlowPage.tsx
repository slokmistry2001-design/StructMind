import Link from 'next/link'

interface FlowPageProps {
  name: string
  icon: string
  accent: string
  desc: string
}

export default function FlowPage({ name, icon, accent, desc }: FlowPageProps) {
  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '32px' }}>
        <Link
          href="/"
          style={{
            color: 'var(--text-tertiary)',
            fontSize: '0.875rem',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            marginBottom: '16px',
          }}
        >
          ← Dashboard
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              background: `${accent}20`,
              border: `1px solid ${accent}40`,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.375rem',
            }}
          >
            {icon}
          </div>
          <div>
            <h1 style={{ color: 'var(--text-primary)', fontSize: '1.5rem', fontWeight: 500 }}>
              {name} Flow
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{desc}</p>
          </div>
        </div>
      </div>

      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '200px',
          gap: '10px',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: '2rem', opacity: 0.35 }}>{icon}</span>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          No {name.toLowerCase()} entries yet
        </p>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
          Use Brain Dump to add entries automatically
        </p>
      </div>
    </div>
  )
}

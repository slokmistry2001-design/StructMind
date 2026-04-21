import Link from 'next/link'
import { FLOW_ICONS } from './Icons'
import FlowSwitcherStrip from './FlowSwitcherStrip'

interface FlowPageProps {
  name: string
  flowKey: string
  accent: string
  desc: string
}

export default function FlowPage({ name, flowKey, accent, desc }: FlowPageProps) {
  const Icon = FLOW_ICONS[flowKey]

  return (
    <div style={{ maxWidth: '1100px' }}>
      {/* Back + header */}
      <FlowSwitcherStrip />

      <div style={{ marginBottom: '24px' }}>
        <Link
          href="/flow"
          style={{
            fontFamily: 'DM Sans, sans-serif',
            color: 'var(--text-secondary)',
            fontSize: '0.875rem',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            marginBottom: '16px',
            minHeight: '44px',
            padding: '0 8px',
            marginLeft: '-8px',
            borderRadius: '8px',
            transition: 'color 0.15s ease',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path d="M13 4l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Flows
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              background: `${accent}18`,
              border: `1px solid ${accent}35`,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {Icon && <Icon size={20} color={accent} />}
          </div>
          <div>
            <h1
              style={{
                color: 'var(--text-primary)',
                fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
                fontWeight: 500,
                marginBottom: '3px',
              }}
            >
              {name} Flow
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{desc}</p>
          </div>
        </div>
      </div>

      {/* Empty state */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '180px',
          gap: '8px',
          textAlign: 'center',
        }}
      >
        {Icon && (
          <div style={{ opacity: 0.3, marginBottom: '4px' }}>
            <Icon size={28} color={accent} />
          </div>
        )}
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          No {name.toLowerCase()} entries yet
        </p>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
          Use Brain Dump to add entries automatically
        </p>
      </div>
    </div>
  )
}

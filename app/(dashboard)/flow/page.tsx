import Link from 'next/link'
import { FLOW_CONFIG, type FlowKey } from '@/lib/flows/config'
import { FLOW_ICONS } from '@/components/ui/Icons'

const FLOW_ORDER: FlowKey[] = [
  'health', 'sports', 'nutrition', 'reading', 'work',
  'music', 'money', 'journal', 'people', 'academic', 'projects',
]

export default function FlowsIndexPage() {
  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 'clamp(1.5rem, 3vw, 2rem)',
          fontWeight: 500,
          color: 'var(--text-primary)',
          marginBottom: '4px',
        }}>
          Your Flows
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontFamily: 'DM Sans, sans-serif' }}>
          Each flow tracks a dimension of your life from Brain Dump entries.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px',
      }}>
        {FLOW_ORDER.map((key) => {
          const cfg = FLOW_CONFIG[key]
          const Icon = FLOW_ICONS[key]

          const card = (
            <div
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '16px',
                borderLeft: `3px solid ${cfg.accent}${cfg.isLive ? '88' : '33'}`,
                opacity: cfg.isLive ? 1 : 0.65,
                transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease',
              }}
            >
              {/* Icon bubble */}
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: `${cfg.accent}18`,
                border: `1px solid ${cfg.accent}30`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                {Icon && <Icon size={18} color={cfg.isLive ? cfg.accent : 'var(--text-tertiary)'} strokeWidth={1.5} />}
              </div>

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.9375rem',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  marginBottom: '3px',
                }}>
                  {cfg.label}
                </div>
                {!cfg.isLive && (
                  <span style={{
                    display: 'inline-block',
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.625rem',
                    letterSpacing: '0.05em',
                    color: 'var(--text-tertiary)',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '4px',
                    padding: '2px 6px',
                    textTransform: 'uppercase',
                  }}>
                    Coming soon
                  </span>
                )}
              </div>

              {/* Arrow for live */}
              {cfg.isLive && (
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, opacity: 0.4 }}>
                  <path d="M7 4l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
          )

          if (!cfg.isLive) {
            return <div key={key}>{card}</div>
          }

          return (
            <Link
              key={key}
              href={cfg.route}
              style={{ textDecoration: 'none', display: 'block' }}
              className="flow-index-card"
            >
              {card}
            </Link>
          )
        })}
      </div>

      <style>{`
        .flow-index-card .card:hover {
          transform: translateY(-2px) scale(1.015);
        }
        @media (max-width: 480px) {
          .flow-index-card .card,
          .flow-index-card + div .card {
            padding: 12px;
          }
        }
      `}</style>
    </div>
  )
}

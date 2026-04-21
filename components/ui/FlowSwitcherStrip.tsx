'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { FLOW_CONFIG, type FlowKey } from '@/lib/flows/config'
import { FLOW_ICONS } from './Icons'

const FLOW_ORDER: FlowKey[] = [
  'health', 'sports', 'nutrition', 'reading', 'work',
  'music', 'money', 'journal', 'people', 'academic', 'projects',
]

export default function FlowSwitcherStrip() {
  const pathname = usePathname()

  return (
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        overflowX: 'auto',
        paddingBottom: '2px',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        marginBottom: '24px',
      }}
      aria-label="Flow switcher"
    >
      {FLOW_ORDER.map((key) => {
        const cfg = FLOW_CONFIG[key]
        const Icon = FLOW_ICONS[key]
        const isActive = pathname === cfg.route
        const isLive = cfg.isLive

        const pillContent = (
          <>
            {Icon && (
              <Icon
                size={14}
                color={isActive ? 'var(--text-primary)' : isLive ? cfg.accent : 'var(--text-tertiary)'}
                strokeWidth={1.5}
              />
            )}
            <span style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '0.8125rem',
              fontWeight: isActive ? 500 : 400,
              whiteSpace: 'nowrap',
            }}>
              {cfg.label}
            </span>
            {!isLive && (
              <span style={{
                fontSize: '0.625rem',
                fontFamily: 'DM Mono, monospace',
                color: 'var(--text-tertiary)',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '4px',
                padding: '1px 4px',
                letterSpacing: '0.03em',
              }}>
                soon
              </span>
            )}
          </>
        )

        const sharedStyle: React.CSSProperties = {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '0 12px',
          height: '36px',
          minHeight: '44px',
          borderRadius: '20px',
          border: isActive
            ? `1px solid ${cfg.accent}55`
            : '1px solid var(--border-subtle)',
          background: isActive
            ? `${cfg.accent}22`
            : 'var(--surface)',
          color: isActive ? 'var(--text-primary)' : isLive ? 'var(--text-secondary)' : 'var(--text-tertiary)',
          opacity: isLive ? 1 : 0.55,
          textDecoration: 'none',
          transition: 'all 0.15s ease',
          flexShrink: 0,
          cursor: isLive ? 'pointer' : 'default',
        }

        if (!isLive) {
          return (
            <span key={key} style={sharedStyle} aria-disabled="true">
              {pillContent}
            </span>
          )
        }

        return (
          <Link key={key} href={cfg.route} style={sharedStyle}>
            {pillContent}
          </Link>
        )
      })}

      <style>{`
        nav::-webkit-scrollbar { display: none; }
      `}</style>
    </nav>
  )
}

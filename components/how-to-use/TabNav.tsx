'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export const TABS = [
  { key: 'start-here',   label: 'Start Here',    icon: '◎' },
  { key: 'brain-dump',   label: 'Brain Dump',    icon: '◉' },
  { key: 'dashboard',    label: 'Dashboard',     icon: '⊡' },
  { key: 'flows',        label: 'The 10 Flows',  icon: '⊞' },
  { key: 'eod-signoff',  label: 'EOD Sign-off',  icon: '✓' },
  { key: 'sidebar',      label: 'Sidebar',       icon: '☰' },
  { key: 'settings',     label: 'Settings',      icon: '⚙' },
  { key: 'tips',         label: 'Tips & FAQ',    icon: '?' },
] as const

export type TabKey = (typeof TABS)[number]['key']

export default function TabNav() {
  const params = useSearchParams()
  const active = (params.get('tab') ?? 'start-here') as TabKey

  return (
    <>
      {/* Desktop: vertical sticky sidebar */}
      <nav className="htu-tab-desktop" style={{
        width: '240px', flexShrink: 0,
        position: 'sticky', top: '0',
        height: '100vh', overflowY: 'auto',
        paddingTop: '32px', paddingRight: '12px',
        display: 'flex', flexDirection: 'column', gap: '2px',
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--text-tertiary)', paddingLeft: '12px',
          marginBottom: '8px', display: 'block',
        }}>
          Sections
        </span>
        {TABS.map(tab => {
          const isActive = active === tab.key
          return (
            <Link
              key={tab.key}
              href={`/how-to-use?tab=${tab.key}`}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '9px 12px',
                borderRadius: '7px',
                textDecoration: 'none',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '0.875rem',
                color: isActive ? 'var(--accent-coral)' : 'var(--text-secondary)',
                background: isActive ? 'var(--surface-elevated)' : 'transparent',
                borderLeft: isActive ? '2px solid var(--accent-coral)' : '2px solid transparent',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{
                fontFamily: 'DM Mono, monospace', fontSize: '0.625rem',
                color: isActive ? 'var(--accent-coral)' : 'var(--text-tertiary)',
                width: '14px', flexShrink: 0, textAlign: 'center',
              }}>
                {tab.icon}
              </span>
              {tab.label}
            </Link>
          )
        })}
      </nav>

      {/* Mobile: horizontal scroll strip */}
      <nav className="htu-tab-mobile" style={{
        display: 'none',
        overflowX: 'auto', overflowY: 'hidden',
        scrollbarWidth: 'none',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--surface)',
        position: 'sticky', top: 0, zIndex: 20,
        WebkitOverflowScrolling: 'touch',
      }}>
        <div style={{ display: 'flex', padding: '0 16px', gap: '4px', whiteSpace: 'nowrap', minWidth: 'max-content' }}>
          {TABS.map(tab => {
            const isActive = active === tab.key
            return (
              <Link
                key={tab.key}
                href={`/how-to-use?tab=${tab.key}`}
                style={{
                  display: 'inline-flex', alignItems: 'center',
                  padding: '12px 14px',
                  textDecoration: 'none',
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.8125rem',
                  color: isActive ? 'var(--accent-coral)' : 'var(--text-secondary)',
                  borderBottom: isActive ? '2px solid var(--accent-coral)' : '2px solid transparent',
                  transition: 'color 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>
      </nav>

      <style>{`
        @media (max-width: 768px) {
          .htu-tab-desktop { display: none !important; }
          .htu-tab-mobile  { display: block !important; }
        }
        .htu-tab-mobile::-webkit-scrollbar { display: none; }
      `}</style>
    </>
  )
}

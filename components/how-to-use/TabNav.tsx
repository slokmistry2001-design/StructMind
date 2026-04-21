'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useSearchParams } from 'next/navigation'
import { TABS, type TabKey } from './tabs'
import { spring } from '@/lib/motion'

const MOBILE_LABELS: Record<string, string> = {
  'start-here': 'Start',
  'brain-dump': 'Dump',
  'dashboard':  'Dash',
  'flows':      'Flows',
  'eod-signoff':'EOD',
  'sidebar':    'Nav',
  'settings':   'Set',
  'tips':       'Tips',
}

function TabIcon({ tabKey, isActive }: { tabKey: string; isActive: boolean }) {
  const color = isActive ? '#fff' : 'var(--text-secondary)'
  const size = 14
  switch (tabKey) {
    case 'start-here':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke={color} strokeWidth="1.5" /><circle cx="10" cy="10" r="2.5" stroke={color} strokeWidth="1.5" /></svg>
    case 'brain-dump':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><polyline points="12,2 7,10 11,10 8,18 13,8 9,8 12,2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    case 'dashboard':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><rect x="2" y="2" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" /><rect x="11" y="2" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" /><rect x="2" y="11" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" /><rect x="11" y="11" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" /></svg>
    case 'flows':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><rect x="7" y="2" width="6" height="4" rx="1" stroke={color} strokeWidth="1.5" /><line x1="10" y1="6" x2="10" y2="9" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><line x1="5" y1="9" x2="15" y2="9" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><line x1="5" y1="9" x2="5" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><line x1="15" y1="9" x2="15" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><rect x="2" y="12" width="6" height="4" rx="1" stroke={color} strokeWidth="1.5" /><rect x="12" y="12" width="6" height="4" rx="1" stroke={color} strokeWidth="1.5" /></svg>
    case 'eod-signoff':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><polyline points="4,10 8,14 16,6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    case 'sidebar':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><line x1="3" y1="6" x2="17" y2="6" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><line x1="3" y1="10" x2="17" y2="10" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><line x1="3" y1="14" x2="17" y2="14" stroke={color} strokeWidth="1.5" strokeLinecap="round" /></svg>
    case 'settings':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="2.5" stroke={color} strokeWidth="1.5" /><path d="M10 2.5L10 4M10 16L10 17.5M2.5 10L4 10M16 10L17.5 10M4.7 4.7L5.75 5.75M14.25 14.25L15.3 15.3M15.3 4.7L14.25 5.75M5.75 14.25L4.7 15.3" stroke={color} strokeWidth="1.5" strokeLinecap="round" /></svg>
    case 'tips':
      return <svg width={size} height={size} viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke={color} strokeWidth="1.5" /><path d="M7.5 7.5C7.5 6.12 8.62 5 10 5C11.38 5 12.5 6.12 12.5 7.5C12.5 9 10 10 10 11.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" /><circle cx="10" cy="14" r="0.75" fill={color} /></svg>
    default:
      return null
  }
}

export default function TabNav() {
  const params = useSearchParams()
  const active = (params.get('tab') ?? 'start-here') as TabKey

  return (
    <>
      {/* ── Desktop: horizontal pill strip ─────────────────────────────── */}
      <div
        className="htu-pill-strip"
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-base)',
          padding: '12px 32px 0',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            paddingBottom: '12px',
            maxWidth: '960px',
            margin: '0 auto',
          }}
        >
          {TABS.map(tab => {
            const isActive = active === tab.key
            return (
              <Link
                key={tab.key}
                href={`/how-to-use?tab=${tab.key}`}
                className={`htu-pill${isActive ? ' htu-pill-active' : ''}`}
                style={{
                  position: 'relative',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  border: isActive ? '1px solid transparent' : '1px solid var(--border-subtle)',
                  background: isActive ? 'transparent' : 'var(--surface)',
                  textDecoration: 'none',
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  display: 'block',
                  flexShrink: 0,
                  transition: 'color 0.15s ease, background 0.15s ease',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="activePill"
                    style={{
                      position: 'absolute',
                      top: -1, right: -1, bottom: -1, left: -1,
                      borderRadius: '9999px',
                      background: 'var(--accent-coral)',
                      boxShadow: '0 2px 8px rgba(196,97,74,0.3)',
                    }}
                    transition={spring}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* ── Mobile: fixed bottom tab bar ───────────────────────────────── */}
      <nav
        className="htu-bottom-bar"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(26,18,8,0.96)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderTop: '1px solid var(--border-subtle)',
          boxShadow: '0 -4px 24px rgba(0,0,0,0.5)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'stretch',
          overflowX: 'auto',
          scrollbarWidth: 'none' as const,
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {TABS.map(tab => {
          const isActive = active === tab.key
          return (
            <Link
              key={tab.key}
              href={`/how-to-use?tab=${tab.key}`}
              style={{
                flex: '1 0 44px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                gap: '4px',
                padding: '10px 4px 8px',
                transition: 'color 0.15s ease',
                minHeight: '60px',
                position: 'relative',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="htuActiveTab"
                  style={{
                    position: 'absolute',
                    top: '6px',
                    borderRadius: '8px',
                    background: 'rgba(156,74,50,0.2)',
                    border: '1px solid rgba(156,74,50,0.25)',
                    height: '32px',
                    width: '40px',
                  }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                />
              )}
              <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TabIcon tabKey={tab.key} isActive={isActive} />
              </span>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.5625rem',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                lineHeight: 1,
                color: isActive ? 'var(--accent-coral)' : 'var(--text-secondary)',
                fontWeight: isActive ? 500 : 400,
                position: 'relative',
                zIndex: 1,
              }}>
                {MOBILE_LABELS[tab.key]}
              </span>
            </Link>
          )
        })}
      </nav>

      <style>{`
        .htu-pill-strip::-webkit-scrollbar { display: none; }
        .htu-bottom-bar::-webkit-scrollbar  { display: none; }
        .htu-pill:not(.htu-pill-active):hover {
          background: var(--surface-elevated) !important;
          transform: scale(1.03);
          transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), background 0.15s ease !important;
        }
        @media (min-width: 769px) { .htu-bottom-bar  { display: none !important; } }
        @media (max-width: 768px) { .htu-pill-strip  { display: none !important; } }
      `}</style>
    </>
  )
}

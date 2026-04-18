import Link from 'next/link'
import { Suspense } from 'react'
import TabNav from '@/components/how-to-use/TabNav'
import { TABS, type TabKey } from '@/components/how-to-use/tabs'
import StartHere     from '@/components/how-to-use/sections/StartHere'
import BrainDump     from '@/components/how-to-use/sections/BrainDump'
import Dashboard     from '@/components/how-to-use/sections/Dashboard'
import Flows         from '@/components/how-to-use/sections/Flows'
import EodSignoff    from '@/components/how-to-use/sections/EodSignoff'
import SidebarNav    from '@/components/how-to-use/sections/SidebarNav'
import SettingsSection from '@/components/how-to-use/sections/SettingsSection'
import Tips          from '@/components/how-to-use/sections/Tips'

function getSection(tab: TabKey) {
  switch (tab) {
    case 'start-here':  return <StartHere />
    case 'brain-dump':  return <BrainDump />
    case 'dashboard':   return <Dashboard />
    case 'flows':       return <Flows />
    case 'eod-signoff': return <EodSignoff />
    case 'sidebar':     return <SidebarNav />
    case 'settings':    return <SettingsSection />
    case 'tips':        return <Tips />
    default:            return <StartHere />
  }
}

export default async function HowToUsePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const params = await searchParams
  const activeKey = (params.tab ?? 'start-here') as TabKey
  const activeIdx  = TABS.findIndex(t => t.key === activeKey)
  const prev = activeIdx > 0 ? TABS[activeIdx - 1] : null
  const next = activeIdx < TABS.length - 1 ? TABS[activeIdx + 1] : null

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Top bar */}
      <div style={{
        borderBottom: '1px solid var(--border-subtle)',
        padding: '14px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--surface)',
        position: 'sticky', top: 0, zIndex: 30,
      }}>
        <Link
          href="/"
          style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            color: 'var(--text-tertiary)', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}
        >
          ← Dashboard
        </Link>
        <span style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: '1.0625rem', fontWeight: 500,
          color: 'var(--text-secondary)',
          position: 'absolute', left: '50%', transform: 'translateX(-50%)',
        }}>
          How to Use
        </span>
        <div style={{ width: '80px' }} />
      </div>

      {/* Mobile tab strip */}
      <Suspense fallback={null}>
        <TabNav />
      </Suspense>

      {/* Body — desktop: sidebar + content */}
      <div style={{
        display: 'flex',
        maxWidth: '1160px',
        margin: '0 auto',
        padding: '0 24px',
      }}>

        {/* Desktop tab nav */}
        <Suspense fallback={null}>
          <TabNav />
        </Suspense>

        {/* Content */}
        <main style={{
          flex: 1, minWidth: 0,
          padding: '48px 0 80px 48px',
          maxWidth: '820px',
        }}>
          {getSection(activeKey)}

          {/* Prev / Next navigation */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginTop: '64px',
            paddingTop: '24px',
            borderTop: '1px solid var(--border-subtle)',
          }}>
            {prev ? (
              <Link
                href={`/how-to-use?tab=${prev.key}`}
                style={{
                  fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                  color: 'var(--text-secondary)', textDecoration: 'none',
                  display: 'flex', flexDirection: 'column', gap: '3px',
                }}
              >
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                  ← Previous
                </span>
                <span style={{ color: 'var(--text-primary)' }}>{prev.label}</span>
              </Link>
            ) : <div />}

            {next ? (
              <Link
                href={`/how-to-use?tab=${next.key}`}
                style={{
                  fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                  color: 'var(--text-secondary)', textDecoration: 'none',
                  display: 'flex', flexDirection: 'column', gap: '3px',
                  alignItems: 'flex-end',
                }}
              >
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                  Next →
                </span>
                <span style={{ color: 'var(--text-primary)' }}>{next.label}</span>
              </Link>
            ) : <div />}
          </div>
        </main>
      </div>

      <style>{`
        /* Hide desktop tab nav on mobile — it's already hidden by TabNav's own media query */
        @media (max-width: 768px) {
          main { padding-left: 0 !important; padding-top: 28px !important; }
        }
      `}</style>
    </div>
  )
}

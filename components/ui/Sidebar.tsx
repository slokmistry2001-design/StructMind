'use client'

import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { spring } from '@/lib/motion'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import {
  IconDashboard, IconChart, IconSettings,
  IconSignOut, IconMenu, IconClose, IconChevronDown, IconChevronRight,
  IconHealth, IconSports, IconNutrition, IconReading,
  IconWork, IconHelp, IconFlows, IconBrainDump,
} from './Icons'
import { FLOW_CONFIG, HIDDEN_FLOWS } from '@/lib/flows/config'

const LIVE_FLOWS_NAV = [
  { name: 'Health',    path: '/flow/health',    key: 'health',    Icon: IconHealth,    sub: [{ label: 'Workouts', path: '/flow/health/workouts' }, { label: 'Sleep', path: '/flow/health/sleep' }] },
  { name: 'Sports',    path: '/flow/sports',    key: 'sports',    Icon: IconSports,    sub: [{ label: 'Sessions', path: '/flow/sports/sessions' }] },
  { name: 'Nutrition', path: '/flow/nutrition', key: 'nutrition', Icon: IconNutrition, sub: [{ label: 'Meals', path: '/flow/nutrition/meals' }] },
  { name: 'Reading',   path: '/flow/reading',   key: 'reading',   Icon: IconReading,   sub: [{ label: 'Books', path: '/flow/reading/books' }] },
  { name: 'Work',      path: '/flow/work',      key: 'work',      Icon: IconWork,      sub: [{ label: 'Logs', path: '/flow/work/logs' }] },
]

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedFlow, setExpandedFlow] = useState<string | null>(null)
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }))
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const fullName = user.user_metadata?.full_name || ''
  const displayName = fullName.split(' ')[0] || user.email?.split('@')[0] || 'You'

  function toggleFlow(key: string) {
    setExpandedFlow(prev => prev === key ? null : key)
  }

  function SidebarContent() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '16px 8px 12px', gap: '1px' }}>

        {/* Wordmark + tagline */}
        <Link href="/" style={{ textDecoration: 'none' }} onClick={() => setMobileOpen(false)}>
          <div style={{ padding: '6px 10px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{
                width: '26px', height: '26px',
                background: 'var(--accent-coral)', borderRadius: '5px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                boxShadow: '0 2px 6px rgba(196,97,74,0.35)',
              }}>
                <span style={{ color: '#fff', fontFamily: 'DM Mono, monospace', fontWeight: 500, fontSize: '0.625rem', letterSpacing: '0.02em' }}>SM</span>
              </div>
              <span style={{ color: 'var(--text-primary)', fontFamily: 'Cormorant Garamond, serif', fontWeight: 600, fontSize: '1.15rem', letterSpacing: '0.01em' }}>
                StructMind
              </span>
            </div>
            <p style={{ fontFamily: 'Caveat, cursive', color: '#8A7660', fontSize: '0.7rem', paddingLeft: '34px', lineHeight: 1.2 }}>
              From Scramble to Structure
            </p>
          </div>
        </Link>

        {/* OVERVIEW section */}
        <p className="section-label" style={{ padding: '0 10px', marginBottom: '4px', color: 'var(--text-tertiary)' }}>Overview</p>

        <Link
          href="/"
          className={`nav-item${pathname === '/' ? ' active' : ''}`}
          onClick={() => setMobileOpen(false)}
          style={{ textDecoration: 'none' }}
        >
          <IconDashboard size={14} color="currentColor" />
          <span>Dashboard</span>
        </Link>

        <Link
          href="/weekly"
          className={`nav-item${pathname === '/weekly' ? ' active' : ''}`}
          onClick={() => setMobileOpen(false)}
          style={{ textDecoration: 'none' }}
        >
          <IconChart size={14} color="currentColor" />
          <span>Weekly Summary</span>
        </Link>

        {/* Divider */}
        <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '8px 10px 6px' }} />
        <p className="section-label" style={{ padding: '0 10px', marginBottom: '4px', color: 'var(--text-tertiary)' }}>Flows</p>

        {/* Live flow nav items with collapsible sub-items */}
        {LIVE_FLOWS_NAV.map(({ name, path, key, Icon, sub }) => {
          const isActive = pathname === path || pathname.startsWith(path + '/')
          const isExpanded = expandedFlow === key
          const dotColor = FLOW_CONFIG[key as keyof typeof FLOW_CONFIG].accent
          return (
            <div key={key}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Link
                  href={path}
                  className={`nav-item${isActive ? ' active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                  style={{ textDecoration: 'none', flex: 1, color: isActive ? 'var(--accent-coral)' : '#C8B89A' }}
                >
                  <Icon size={14} color={dotColor} />
                  <span style={{ flex: 1 }}>{name}</span>
                </Link>
                <button
                  onClick={() => toggleFlow(key)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: '7px 6px', color: 'var(--text-tertiary)',
                    display: 'flex', alignItems: 'center', flexShrink: 0,
                    borderRadius: '6px', transition: 'color 0.15s ease',
                  }}
                  aria-label={isExpanded ? `Collapse ${name}` : `Expand ${name}`}
                >
                  {isExpanded
                    ? <IconChevronDown size={11} color="currentColor" />
                    : <IconChevronRight size={11} color="currentColor" />
                  }
                </button>
              </div>

              {isExpanded && (
                <div style={{ paddingLeft: '28px', paddingBottom: '2px' }}>
                  {sub.map(s => (
                    <Link
                      key={s.path}
                      href={s.path}
                      className={`nav-item${pathname === s.path ? ' active' : ''}`}
                      onClick={() => setMobileOpen(false)}
                      style={{ textDecoration: 'none', fontSize: '0.75rem', minHeight: '32px', paddingTop: '6px', paddingBottom: '6px' }}
                    >
                      <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border-emphasis)', flexShrink: 0 }} />
                      <span>{s.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {/* Under works — hidden flows, non-clickable */}
        <div style={{ margin: '10px 10px 4px', height: '1px', background: 'var(--border-subtle)' }} />
        <div style={{ padding: '2px 10px 6px' }}>
          <span style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
            letterSpacing: '0.1em', textTransform: 'uppercase',
            color: 'var(--text-tertiary)', display: 'block', marginBottom: '2px',
          }}>
            Under works
          </span>
          <span style={{
            fontFamily: 'Caveat, cursive', fontSize: '0.7rem',
            color: 'var(--text-tertiary)', opacity: 0.6,
            display: 'block', marginBottom: '6px', fontStyle: 'italic',
          }}>
            Coming soon
          </span>
          {HIDDEN_FLOWS.map(key => (
            <div key={key} style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.65rem',
              color: 'var(--text-tertiary)', opacity: 0.5,
              padding: '3px 0',
              letterSpacing: '0.03em',
            }}>
              {FLOW_CONFIG[key].label}
            </div>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        {/* Divider + bottom */}
        <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '6px 10px 8px' }} />
        <div style={{ padding: '0 2px' }}>

          {/* How to Use */}
          <Link
            href="/how-to-use"
            className={`nav-item${pathname === '/how-to-use' ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
            style={{ textDecoration: 'none' }}
          >
            <IconHelp size={13} color="currentColor" />
            <span>How to Use</span>
          </Link>

          {/* Settings link */}
          <button className="nav-item" style={{ border: 'none' }}>
            <IconSettings size={13} color="currentColor" />
            <span>Settings</span>
          </button>

          {/* User row */}
          <button
            onClick={handleLogout}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '9px',
              padding: '8px 10px', borderRadius: '7px', border: 'none',
              background: 'transparent', cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(200,184,154,0.06)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
            title="Sign out"
          >
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: 'var(--accent-coral)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <span style={{ color: '#fff', fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem', fontWeight: 600 }}>
                {(fullName[0] || user.email?.[0] || 'S').toUpperCase()}
              </span>
            </div>
            <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
              <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {fullName || displayName}
              </div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: '#8A7660', letterSpacing: '0.04em' }}>
                Free Plan
              </div>
            </div>
            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', flexShrink: 0 }}>›</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Mobile top bar */}
      <div
        className="mobile-topbar"
        style={{
          display: 'none', position: 'fixed', top: 0, left: 0, right: 0,
          height: '52px', background: 'var(--surface)', borderBottom: '1px solid var(--border-subtle)',
          alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '22px', height: '22px', background: 'var(--accent-coral)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', fontWeight: 500 }}>SM</span>
          </div>
          <span style={{ color: 'var(--text-primary)', fontFamily: 'Cormorant Garamond, serif', fontWeight: 500, fontSize: '1rem' }}>StructMind</span>
        </div>
        {today && (
          <span style={{ fontFamily: 'DM Mono, monospace', color: 'var(--accent-amber)', fontSize: '0.5625rem', letterSpacing: '0.08em', textTransform: 'uppercase', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
            {today}
          </span>
        )}
        {/* Spacer to keep wordmark centered */}
        <div style={{ width: '44px' }} />
      </div>

      {/* Desktop sidebar — 220px fixed */}
      <aside
        className="desktop-sidebar"
        style={{ width: '220px', flexShrink: 0, background: 'rgba(26,18,8,0.92)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRight: '1px solid var(--border-subtle)', height: '100vh', position: 'sticky', top: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}
      >
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Mobile overlay */}
            <motion.div
              key="overlay"
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40 }}
            />

            {/* Mobile drawer */}
            <motion.aside
              key="drawer"
              className="mobile-sidebar"
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={spring}
              style={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: '220px', background: 'rgba(26,18,8,0.92)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRight: '1px solid var(--border-subtle)', zIndex: 45, overflowY: 'auto' }}
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Mobile bottom tab bar ────────────────────────────────────────────── */}
      <MobileTabBar
        pathname={pathname}
        onOpenMenu={() => setMobileOpen(true)}
      />
    </>
  )
}

function MobileTabBar({ pathname, onOpenMenu }: { pathname: string; onOpenMenu: () => void }) {
  const isHome = pathname === '/'
  const isFlows = pathname.startsWith('/flow/')

  function openBrainDump() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('brain-dump-open'))
    }
  }

  const NAV_TABS = [
    { id: 'home',  label: 'Home',  Icon: IconDashboard, href: '/',             isActive: isHome },
    { id: 'flows', label: 'Flows', Icon: IconFlows,     href: '/flow/health',  isActive: isFlows },
  ]

  return (
    <nav
      className="mobile-bottom-bar"
      style={{
        display: 'none',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        background: 'rgba(26,18,8,0.96)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: '1px solid var(--border-subtle)',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.5)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        alignItems: 'stretch',
      }}
    >
      {/* Left nav tabs */}
      {NAV_TABS.map(({ id, label, Icon, href, isActive }) => (
        <a
          key={id}
          href={href}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            padding: '10px 4px 8px',
            minHeight: '60px',
            textDecoration: 'none',
            position: 'relative',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          {isActive && (
            <motion.div
              layoutId="mobileTabPill"
              style={{
                position: 'absolute',
                top: '6px',
                borderRadius: '10px',
                background: 'rgba(156,74,50,0.2)',
                border: '1px solid rgba(156,74,50,0.25)',
                height: '34px',
                width: '52px',
              }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            />
          )}
          <Icon
            size={22}
            color={isActive ? 'var(--accent-coral)' : 'var(--text-secondary)'}
          />
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.5625rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: isActive ? 'var(--accent-coral)' : 'var(--text-secondary)',
            lineHeight: 1,
            fontWeight: isActive ? 500 : 400,
          }}>
            {label}
          </span>
        </a>
      ))}

      {/* Center: Brain Dump action */}
      <button
        onClick={openBrainDump}
        style={{
          flex: '0 0 72px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          padding: '0 4px 8px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        aria-label="Open Brain Dump"
      >
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: 'var(--accent-coral)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(156,74,50,0.5), 0 1px 0 rgba(255,255,255,0.12) inset',
          marginTop: '-18px',
          transition: 'transform 0.15s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.15s ease',
          flexShrink: 0,
        }}>
          <IconBrainDump size={20} color="#fff" />
        </div>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.5625rem',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--accent-coral)',
          lineHeight: 1,
          fontWeight: 500,
        }}>
          Dump
        </span>
      </button>

      {/* Right nav tabs */}
      <a
        href="/how-to-use"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          padding: '10px 4px 8px',
          minHeight: '60px',
          textDecoration: 'none',
          position: 'relative',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        {pathname === '/how-to-use' && (
          <motion.div
            layoutId="mobileTabPill"
            style={{
              position: 'absolute',
              top: '6px',
              borderRadius: '10px',
              background: 'rgba(156,74,50,0.2)',
              border: '1px solid rgba(156,74,50,0.25)',
              height: '34px',
              width: '52px',
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          />
        )}
        <IconHelp
          size={22}
          color={pathname === '/how-to-use' ? 'var(--accent-coral)' : 'var(--text-secondary)'}
        />
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.5625rem',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: pathname === '/how-to-use' ? 'var(--accent-coral)' : 'var(--text-secondary)',
          lineHeight: 1,
        }}>
          Help
        </span>
      </a>

      <button
        onClick={onOpenMenu}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          padding: '10px 4px 8px',
          minHeight: '60px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
        aria-label="Open navigation"
      >
        <IconMenu size={22} color="var(--text-secondary)" />
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.5625rem',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          lineHeight: 1,
        }}>
          More
        </span>
      </button>

      <style>{`
        @media (max-width: 899px) {
          .mobile-bottom-bar { display: flex !important; }
        }
      `}</style>
    </nav>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import {
  IconDashboard, IconHealth, IconSports, IconNutrition, IconReading,
  IconMusic, IconAcademic, IconWork, IconProjects, IconPeople, IconMoney,
  IconSignOut, IconMenu, IconClose, IconChevronDown, IconChevronRight,
} from './Icons'

const FLOWS = [
  {
    name: 'Health',    path: '/flow/health',    key: 'health',    Icon: IconHealth,
    sub: [{ label: 'Workouts', path: '/flow/health/workouts' }, { label: 'Sleep', path: '/flow/health/sleep' }],
  },
  {
    name: 'Sports',    path: '/flow/sports',    key: 'sports',    Icon: IconSports,
    sub: [{ label: 'Sessions', path: '/flow/sports/sessions' }],
  },
  {
    name: 'Nutrition', path: '/flow/nutrition', key: 'nutrition', Icon: IconNutrition,
    sub: [{ label: 'Meals', path: '/flow/nutrition/meals' }],
  },
  {
    name: 'Reading',   path: '/flow/reading',   key: 'reading',   Icon: IconReading,
    sub: [{ label: 'Books', path: '/flow/reading/books' }],
  },
  {
    name: 'Music',     path: '/flow/music',     key: 'music',     Icon: IconMusic,
    sub: [{ label: 'Songs', path: '/flow/music/songs' }],
  },
  {
    name: 'Academic',  path: '/flow/academic',  key: 'academic',  Icon: IconAcademic,
    sub: [{ label: 'Courses', path: '/flow/academic/courses' }],
  },
  {
    name: 'Work',      path: '/flow/work',      key: 'work',      Icon: IconWork,
    sub: [{ label: 'Logs', path: '/flow/work/logs' }],
  },
  {
    name: 'Projects',  path: '/flow/projects',  key: 'projects',  Icon: IconProjects,
    sub: [{ label: 'All Projects', path: '/flow/projects/list' }],
  },
  {
    name: 'People',    path: '/flow/people',    key: 'people',    Icon: IconPeople,
    sub: [{ label: 'Contacts', path: '/flow/people/contacts' }],
  },
  {
    name: 'Money',     path: '/flow/money',     key: 'money',     Icon: IconMoney,
    sub: [{ label: 'Expenses', path: '/flow/money/expenses' }],
  },
]

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedFlow, setExpandedFlow] = useState<string | null>(null)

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
              <span style={{ color: 'var(--text-primary)', fontFamily: 'Cormorant Garamond, serif', fontWeight: 500, fontSize: '1rem', letterSpacing: '0.01em' }}>
                StructMind
              </span>
            </div>
            <p style={{ fontFamily: 'Caveat, cursive', color: 'var(--text-tertiary)', fontSize: '0.8125rem', paddingLeft: '34px', lineHeight: 1.2 }}>
              From Scramble to Structure
            </p>
          </div>
        </Link>

        {/* Dashboard */}
        <Link
          href="/"
          className={`nav-item${pathname === '/' ? ' active' : ''}`}
          onClick={() => setMobileOpen(false)}
          style={{ textDecoration: 'none' }}
        >
          <IconDashboard size={14} color="currentColor" />
          <span>Dashboard</span>
        </Link>

        {/* Divider */}
        <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '8px 10px 6px' }} />
        <p className="section-label" style={{ padding: '0 10px', marginBottom: '4px' }}>Flows</p>

        {/* Flow nav items with collapsible sub-items */}
        {FLOWS.map(({ name, path, key, Icon, sub }) => {
          const isActive = pathname === path || pathname.startsWith(path + '/')
          const isExpanded = expandedFlow === key
          return (
            <div key={key}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Link
                  href={path}
                  className={`nav-item${isActive ? ' active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                  style={{ textDecoration: 'none', flex: 1 }}
                >
                  <Icon size={14} color="currentColor" />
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

        <div style={{ flex: 1 }} />

        {/* Divider + user */}
        <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '6px 10px 8px' }} />
        <div style={{ padding: '0 10px' }}>
          <p style={{ fontFamily: 'DM Mono, monospace', color: 'var(--text-tertiary)', fontSize: '0.5625rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
            {displayName}
          </p>
          <button onClick={handleLogout} className="nav-item" style={{ paddingLeft: 0 }}>
            <IconSignOut size={13} color="currentColor" />
            <span>Sign out</span>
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
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', padding: '8px', minHeight: '44px', minWidth: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <IconClose size={18} color="currentColor" /> : <IconMenu size={18} color="currentColor" />}
        </button>
      </div>

      {/* Desktop sidebar — 220px fixed */}
      <aside
        className="desktop-sidebar"
        style={{ width: '220px', flexShrink: 0, background: 'var(--surface)', borderRight: '1px solid var(--border-subtle)', height: '100vh', position: 'sticky', top: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div onClick={() => setMobileOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40 }} />
      )}

      {/* Mobile drawer */}
      <aside
        className="mobile-sidebar"
        style={{ position: 'fixed', left: mobileOpen ? 0 : '-220px', top: 0, bottom: 0, width: '220px', background: 'var(--surface)', borderRight: '1px solid var(--border-subtle)', zIndex: 45, transition: 'left 0.22s var(--ease-out)', overflowY: 'auto' }}
      >
        <SidebarContent />
      </aside>
    </>
  )
}

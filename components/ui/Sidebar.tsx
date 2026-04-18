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
  IconMusic, IconAcademic, IconWork, IconProjects, IconPeople, IconMoney,
  IconHelp,
} from './Icons'

// Unique accent color per flow — no repeats
const FLOW_COLORS: Record<string, string> = {
  health:    '#B84A4A',
  sports:    '#C4753A',
  nutrition: '#B8A83A',
  reading:   '#8AAA5A',
  music:     '#3D6B45',
  academic:  '#3A8A8A',
  work:      '#3A5F8A',
  projects:  '#7A4A8A',
  people:    '#8A4A6A',
  money:     '#7A8AAA',
}

const FLOWS = [
  { name: 'Health',    path: '/flow/health',    key: 'health',    Icon: IconHealth,    sub: [{ label: 'Workouts', path: '/flow/health/workouts' }, { label: 'Sleep', path: '/flow/health/sleep' }] },
  { name: 'Sports',    path: '/flow/sports',    key: 'sports',    Icon: IconSports,    sub: [{ label: 'Sessions', path: '/flow/sports/sessions' }] },
  { name: 'Nutrition', path: '/flow/nutrition', key: 'nutrition', Icon: IconNutrition, sub: [{ label: 'Meals', path: '/flow/nutrition/meals' }] },
  { name: 'Reading',   path: '/flow/reading',   key: 'reading',   Icon: IconReading,   sub: [{ label: 'Books', path: '/flow/reading/books' }] },
  { name: 'Music',     path: '/flow/music',     key: 'music',     Icon: IconMusic,     sub: [{ label: 'Songs', path: '/flow/music/songs' }] },
  { name: 'Academic',  path: '/flow/academic',  key: 'academic',  Icon: IconAcademic,  sub: [{ label: 'Courses', path: '/flow/academic/courses' }] },
  { name: 'Work',      path: '/flow/work',      key: 'work',      Icon: IconWork,      sub: [{ label: 'Logs', path: '/flow/work/logs' }] },
  { name: 'Projects',  path: '/flow/projects',  key: 'projects',  Icon: IconProjects,  sub: [{ label: 'All Projects', path: '/flow/projects/list' }] },
  { name: 'People',    path: '/flow/people',    key: 'people',    Icon: IconPeople,    sub: [{ label: 'Contacts', path: '/flow/people/contacts' }] },
  { name: 'Money',     path: '/flow/money',     key: 'money',     Icon: IconMoney,     sub: [{ label: 'Expenses', path: '/flow/money/expenses' }] },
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

        {/* Flow nav items with collapsible sub-items */}
        {FLOWS.map(({ name, path, key, Icon, sub }) => {
          const isActive = pathname === path || pathname.startsWith(path + '/')
          const isExpanded = expandedFlow === key
          const dotColor = FLOW_COLORS[key]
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
    </>
  )
}

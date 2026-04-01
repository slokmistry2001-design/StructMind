'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import {
  IconDashboard, IconHealth, IconSports, IconNutrition, IconReading,
  IconMusic, IconAcademic, IconWork, IconProjects, IconPeople, IconMoney,
  IconSignOut, IconMenu, IconClose,
} from './Icons'

const FLOWS = [
  { name: 'Health',    path: '/flow/health',    Icon: IconHealth    },
  { name: 'Sports',    path: '/flow/sports',    Icon: IconSports    },
  { name: 'Nutrition', path: '/flow/nutrition', Icon: IconNutrition },
  { name: 'Reading',   path: '/flow/reading',   Icon: IconReading   },
  { name: 'Music',     path: '/flow/music',     Icon: IconMusic     },
  { name: 'Academic',  path: '/flow/academic',  Icon: IconAcademic  },
  { name: 'Work',      path: '/flow/work',      Icon: IconWork      },
  { name: 'Projects',  path: '/flow/projects',  Icon: IconProjects  },
  { name: 'People',    path: '/flow/people',    Icon: IconPeople    },
  { name: 'Money',     path: '/flow/money',     Icon: IconMoney     },
]

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  // First word of full_name, or email prefix
  const fullName = user.user_metadata?.full_name || ''
  const displayName = fullName.split(' ')[0] || user.email?.split('@')[0] || 'You'

  function SidebarContent() {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          padding: '16px 8px',
          gap: '2px',
        }}
      >
        {/* Wordmark */}
        <Link
          href="/"
          style={{ textDecoration: 'none' }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 10px',
              marginBottom: '12px',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                background: 'var(--accent-coral)',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 2px 6px rgba(196,97,74,0.35)',
              }}
            >
              <span
                style={{
                  color: '#fff',
                  fontFamily: 'DM Mono, monospace',
                  fontWeight: 500,
                  fontSize: '0.6875rem',
                  letterSpacing: '0.02em',
                }}
              >
                SM
              </span>
            </div>
            <span
              style={{
                color: 'var(--text-primary)',
                fontFamily: 'Cormorant Garamond, serif',
                fontWeight: 500,
                fontSize: '1.0625rem',
                letterSpacing: '0.01em',
              }}
            >
              StructMind
            </span>
          </div>
        </Link>

        {/* Dashboard */}
        <Link
          href="/"
          className={`nav-item${pathname === '/' ? ' active' : ''}`}
          onClick={() => setMobileOpen(false)}
          style={{ textDecoration: 'none' }}
        >
          <IconDashboard size={15} color="currentColor" />
          <span>Dashboard</span>
        </Link>

        {/* Divider */}
        <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '8px 10px 6px' }} />

        {/* Flows section */}
        <p className="section-label" style={{ padding: '0 10px', marginBottom: '4px' }}>
          Flows
        </p>

        {FLOWS.map(({ name, path, Icon }) => {
          const isActive = pathname === path
          return (
            <Link
              key={path}
              href={path}
              className={`nav-item${isActive ? ' active' : ''}`}
              onClick={() => setMobileOpen(false)}
              style={{ textDecoration: 'none' }}
            >
              <Icon size={15} color="currentColor" />
              <span>{name}</span>
            </Link>
          )
        })}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Divider */}
        <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '6px 10px 8px' }} />

        {/* User + sign out */}
        <div style={{ padding: '0 10px' }}>
          <p
            style={{
              fontFamily: 'DM Mono, monospace',
              color: 'var(--text-tertiary)',
              fontSize: '0.625rem',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '6px',
            }}
          >
            {displayName}
          </p>
          <button
            onClick={handleLogout}
            className="nav-item"
            style={{ paddingLeft: 0 }}
          >
            <IconSignOut size={14} color="currentColor" />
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
        style={{
          display: 'none',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '52px',
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border-subtle)',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          zIndex: 50,
        }}
        className="mobile-topbar"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '24px',
              height: '24px',
              background: 'var(--accent-coral)',
              borderRadius: '5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: '#fff', fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', fontWeight: 500 }}>SM</span>
          </div>
          <span
            style={{
              color: 'var(--text-primary)',
              fontFamily: 'Cormorant Garamond, serif',
              fontWeight: 500,
              fontSize: '1rem',
            }}
          >
            StructMind
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            padding: '8px',
            minHeight: '44px',
            minWidth: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <IconClose size={18} color="currentColor" /> : <IconMenu size={18} color="currentColor" />}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside
        style={{
          width: '210px',
          flexShrink: 0,
          background: 'var(--surface)',
          borderRight: '1px solid var(--border-subtle)',
          height: '100vh',
          position: 'sticky',
          top: 0,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
        className="desktop-sidebar"
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            zIndex: 40,
          }}
          className="mobile-overlay"
        />
      )}

      {/* Mobile drawer */}
      <aside
        style={{
          position: 'fixed',
          left: mobileOpen ? 0 : '-220px',
          top: 0,
          bottom: 0,
          width: '220px',
          background: 'var(--surface)',
          borderRight: '1px solid var(--border-subtle)',
          zIndex: 45,
          transition: 'left 0.2s ease',
          overflowY: 'auto',
        }}
        className="mobile-sidebar"
      >
        <SidebarContent />
      </aside>
    </>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

const FLOWS = [
  { name: 'Health',    path: '/flow/health',    icon: '❤️' },
  { name: 'Sports',    path: '/flow/sports',    icon: '🏀' },
  { name: 'Nutrition', path: '/flow/nutrition', icon: '🥗' },
  { name: 'Reading',   path: '/flow/reading',   icon: '📚' },
  { name: 'Music',     path: '/flow/music',     icon: '🎵' },
  { name: 'Academic',  path: '/flow/academic',  icon: '🎓' },
  { name: 'Work',      path: '/flow/work',      icon: '💼' },
  { name: 'Projects',  path: '/flow/projects',  icon: '🚀' },
  { name: 'People',    path: '/flow/people',    icon: '👥' },
  { name: 'Money',     path: '/flow/money',     icon: '💰' },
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

  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'You'

  const SidebarContent = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '20px 12px',
        gap: '4px',
      }}
    >
      {/* Logo */}
      <Link
        href="/"
        style={{ textDecoration: 'none' }}
        onClick={() => setMobileOpen(false)}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 12px',
            marginBottom: '8px',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              background: 'var(--accent-coral)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ color: '#fff', fontWeight: 600, fontSize: '1rem' }}>S</span>
          </div>
          <span
            style={{
              color: 'var(--text-primary)',
              fontWeight: 500,
              fontSize: '1rem',
            }}
          >
            StructMind
          </span>
        </div>
      </Link>

      {/* Home */}
      <Link
        href="/"
        className={`nav-item${pathname === '/' ? ' active' : ''}`}
        onClick={() => setMobileOpen(false)}
        style={{ textDecoration: 'none' }}
      >
        <span style={{ fontSize: '1rem' }}>🏠</span>
        <span>Dashboard</span>
      </Link>

      {/* Divider */}
      <div
        style={{
          height: '1px',
          background: 'var(--border-subtle)',
          margin: '8px 12px',
        }}
      />

      {/* Flows label */}
      <p
        style={{
          color: 'var(--text-tertiary)',
          fontSize: '0.6875rem',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          padding: '0 12px',
          marginBottom: '4px',
        }}
      >
        Flows
      </p>

      {/* Flow nav items */}
      {FLOWS.map((flow) => {
        const isActive = pathname === flow.path
        return (
          <Link
            key={flow.path}
            href={flow.path}
            className={`nav-item${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
            style={{ textDecoration: 'none' }}
          >
            <span style={{ fontSize: '1rem' }}>{flow.icon}</span>
            <span>{flow.name}</span>
          </Link>
        )
      })}

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Divider */}
      <div
        style={{
          height: '1px',
          background: 'var(--border-subtle)',
          margin: '8px 12px',
        }}
      />

      {/* User + logout */}
      <div style={{ padding: '4px 12px 0' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem', marginBottom: '8px' }}>
          {displayName}
        </p>
        <button
          onClick={handleLogout}
          className="nav-item"
          style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}
        >
          <span style={{ fontSize: '1rem' }}>→</span>
          <span>Sign out</span>
        </button>
      </div>
    </div>
  )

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
          height: '56px',
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border-subtle)',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          zIndex: 50,
        }}
        className="mobile-topbar"
      >
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>StructMind</span>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            fontSize: '1.25rem',
            padding: '8px',
            minHeight: '44px',
            minWidth: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside
        style={{
          width: '220px',
          flexShrink: 0,
          background: 'var(--surface)',
          borderRight: '1px solid var(--border-subtle)',
          height: '100vh',
          position: 'sticky',
          top: 0,
          overflowY: 'auto',
        }}
        className="desktop-sidebar"
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer overlay */}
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
          left: mobileOpen ? 0 : '-260px',
          top: 0,
          bottom: 0,
          width: '260px',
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

      <style>{`
        @media (max-width: 767px) {
          .desktop-sidebar { display: none !important; }
          .mobile-topbar { display: flex !important; }
        }
        @media (min-width: 768px) {
          .mobile-sidebar { display: none !important; }
          .mobile-overlay { display: none !important; }
        }
        @media (min-width: 768px) {
          .md-padding { padding: var(--padding-desktop) !important; }
        }
      `}</style>
    </>
  )
}

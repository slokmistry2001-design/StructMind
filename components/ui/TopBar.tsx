'use client'

import { useState, useRef, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import {
  IconPencil, IconSearch, IconBell, IconPlus, IconChevronDown, IconFlame,
  IconSignOut,
} from './Icons'

const QUICK_ADD_ITEMS = [
  { label: 'Log Workout',       path: '/flow/health',    color: '#B84A4A' },
  { label: 'Log Meal',          path: '/flow/nutrition', color: '#B8A83A' },
  { label: 'Log Book Progress', path: '/flow/reading',   color: '#8AAA5A' },
  { label: 'Add Expense',       path: '/flow/money',     color: '#7A8AAA' },
  { label: 'Add Person',        path: '/flow/people',    color: '#8A4A6A' },
  { label: 'Log Sport',         path: '/flow/sports',    color: '#C4753A' },
]

const BREADCRUMB_MAP: Record<string, string> = {
  '/': 'Dashboard',
  '/flow/health': 'Health', '/flow/sports': 'Sports', '/flow/nutrition': 'Nutrition',
  '/flow/reading': 'Reading', '/flow/music': 'Music', '/flow/academic': 'Academic',
  '/flow/work': 'Work', '/flow/projects': 'Projects', '/flow/people': 'People', '/flow/money': 'Money',
}

interface TopBarProps {
  user: User
  onOpenBrainDump?: () => void
  streak?: number
  todayCount?: number
}

export default function TopBar({ user, onOpenBrainDump, streak = 0, todayCount = 0 }: TopBarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }))
  }, [])
  const quickAddRef = useRef<HTMLDivElement>(null)
  const avatarRef = useRef<HTMLDivElement>(null)

  const initial = ((user.user_metadata?.full_name?.[0]) || user.email?.[0] || 'S').toUpperCase()

  // Build breadcrumb
  const isFlow = pathname.startsWith('/flow/')
  const crumbLabel = BREADCRUMB_MAP[pathname] ?? 'Flow'

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (quickAddRef.current && !quickAddRef.current.contains(e.target as Node)) setQuickAddOpen(false)
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) setAvatarOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 20, flexShrink: 0,
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '0 20px', height: '56px',
      background: 'rgba(26,18,8,0.88)',
      backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
    }} className="desktop-topbar">

      {/* Left — date | separator | breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', flex: '0 0 auto', minWidth: 0 }}>
        {today && (
          <>
            <span style={{ fontFamily: 'DM Mono, monospace', color: 'var(--parchment)', fontSize: '0.6875rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, lineHeight: 1 }}>
              {today}
            </span>
            <div style={{ width: '1px', height: '14px', background: 'var(--border-subtle)', margin: '0 12px', flexShrink: 0 }} />
          </>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', color: 'var(--dust)', fontSize: '0.6875rem', letterSpacing: '0.05em' }}>Home</span>
          <span style={{ color: 'var(--dust)', fontSize: '0.6875rem', lineHeight: 1 }}>›</span>
          <span style={{ fontFamily: 'DM Mono, monospace', color: 'var(--dust)', fontSize: '0.6875rem', letterSpacing: '0.05em', fontWeight: 500 }}>
            {isFlow ? crumbLabel : 'Dashboard'}
          </span>
        </div>
      </div>

      {/* Center — entry count pill + search */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
        <div style={{
          height: '28px', padding: '0 10px', borderRadius: '6px', flexShrink: 0,
          background: 'rgba(92,74,50,0.15)', border: '1px solid rgba(92,74,50,0.25)',
          display: 'flex', alignItems: 'center',
          fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem', color: 'var(--coffee-light)',
          whiteSpace: 'nowrap',
        }}>
          {todayCount} today
        </div>
        <div style={{ maxWidth: '280px', flex: 1, position: 'relative' }}>
          <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <IconSearch size={13} color="var(--text-tertiary)" />
          </div>
          <input
            type="text"
            placeholder="Search entries..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={{
              width: '100%', height: '32px', paddingLeft: '30px', paddingRight: '12px',
              background: searchFocused ? 'var(--surface-elevated)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${searchFocused ? 'var(--border-emphasis)' : 'var(--border-subtle)'}`,
              borderRadius: '7px', outline: 'none',
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', color: 'var(--text-primary)',
              transition: 'background 0.15s ease, border-color 0.15s ease',
            }}
          />
        </div>
      </div>

      {/* Right — actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>

        {/* Streak pill */}
        {streak > 0 && (
          <div style={{
            height: '32px', padding: '0 10px', borderRadius: '7px', flexShrink: 0,
            background: 'rgba(196,117,58,0.15)', border: '1px solid rgba(196,117,58,0.25)',
            display: 'flex', alignItems: 'center', gap: '5px',
            fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem', fontWeight: 500, color: 'var(--accent-coral)',
          }}>
            <IconFlame size={14} color="var(--accent-coral)" />
            {streak}
          </div>
        )}

        {/* Notification bell */}
        <button style={{
          height: '32px', padding: '0 8px', borderRadius: '7px', border: '1px solid var(--border-subtle)',
          background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '5px', color: 'var(--text-tertiary)', transition: 'border-color 0.15s ease, color 0.15s ease',
          position: 'relative',
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-emphasis)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-subtle)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-tertiary)' }}
          aria-label="Notifications"
        >
          <IconBell size={13} color="currentColor" />
          <span style={{
            background: 'var(--accent-amber)', color: '#fff',
            borderRadius: '8px', fontSize: '0.5625rem', fontWeight: 500,
            padding: '1px 4px', lineHeight: 1.4, fontFamily: 'DM Mono, monospace',
          }}>3</span>
        </button>

        {/* Quick Add dropdown */}
        <div ref={quickAddRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setQuickAddOpen(v => !v)}
            style={{
              height: '32px', padding: '0 10px', borderRadius: '7px',
              border: '1px solid var(--border-subtle)', background: 'transparent',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px',
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', fontWeight: 500,
              color: 'var(--text-secondary)', transition: 'border-color 0.15s ease, color 0.15s ease, background 0.15s ease',
            }}
            onMouseEnter={e => { const b = e.currentTarget; b.style.borderColor = 'var(--border-emphasis)'; b.style.color = 'var(--text-primary)' }}
            onMouseLeave={e => { const b = e.currentTarget; b.style.borderColor = 'var(--border-subtle)'; b.style.color = 'var(--text-secondary)' }}
          >
            <IconPlus size={12} color="currentColor" />
            <span>Quick Add</span>
            <IconChevronDown size={10} color="currentColor" />
          </button>

          {quickAddOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 6px)', right: 0,
              width: '176px', background: 'var(--surface-elevated)',
              border: '1px solid var(--border-emphasis)', borderRadius: '10px',
              padding: '4px', boxShadow: 'var(--shadow-elevated)', zIndex: 100,
            }}>
              <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '6px 10px 4px' }}>
                Quick Log
              </p>
              {QUICK_ADD_ITEMS.map(({ label, path, color }) => (
                <button
                  key={path}
                  onClick={() => { router.push(path); setQuickAddOpen(false) }}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '7px 10px', borderRadius: '7px', border: 'none',
                    background: 'transparent', cursor: 'pointer',
                    fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', color: 'var(--text-secondary)',
                    transition: 'background 0.1s ease, color 0.1s ease', textAlign: 'left',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)' }}
                >
                  <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: color, flexShrink: 0 }} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Brain Dump button */}
        <button
          className="btn-primary"
          style={{ height: '32px', padding: '0 12px', fontSize: '0.8125rem', gap: '5px', minHeight: 'unset' }}
          onClick={onOpenBrainDump}
        >
          <IconPencil size={12} color="currentColor" />
          Brain Dump
        </button>

        {/* Avatar + dropdown */}
        <div ref={avatarRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setAvatarOpen(v => !v)}
            style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: 'var(--surface-elevated)', border: '1px solid var(--border-emphasis)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', flexShrink: 0, transition: 'border-color 0.15s ease',
            }}
            aria-label="Account menu"
          >
            <span style={{ fontFamily: 'DM Mono, monospace', color: 'var(--text-secondary)', fontSize: '0.625rem', fontWeight: 500 }}>
              {initial}
            </span>
          </button>

          {avatarOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 6px)', right: 0,
              width: '148px', background: 'var(--surface-elevated)',
              border: '1px solid var(--border-emphasis)', borderRadius: '10px',
              padding: '4px', boxShadow: 'var(--shadow-elevated)', zIndex: 100,
            }}>
              <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '6px 10px 4px' }}>
                {user.email?.split('@')[0]}
              </p>
              <button
                onClick={handleSignOut}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '7px 10px', borderRadius: '7px', border: 'none',
                  background: 'transparent', cursor: 'pointer',
                  fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', color: 'var(--text-secondary)',
                  transition: 'background 0.1s ease, color 0.1s ease',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)' }}
              >
                <IconSignOut size={13} color="currentColor" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 899px) { .desktop-topbar { display: none !important; } }
      `}</style>
    </header>
  )
}

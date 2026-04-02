import type { User } from '@supabase/supabase-js'
import { IconPencil } from './Icons'

interface TopBarProps {
  user: User
  pageTitle?: string
  onOpenBrainDump?: () => void
}

export default function TopBar({ user, pageTitle, onOpenBrainDump }: TopBarProps) {
  const fullName = user.user_metadata?.full_name || ''
  const initial = (fullName[0] || user.email?.[0] || 'S').toUpperCase()

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        padding: '0 var(--padding-desktop)',
        height: '52px',
        background: 'rgba(26,18,8,0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
        flexShrink: 0,
      }}
      className="desktop-topbar"
    >
      {/* Left — page title */}
      <p
        style={{
          fontFamily: 'Cormorant Garamond, serif',
          color: 'var(--text-secondary)',
          fontSize: '0.9375rem',
          fontWeight: 500,
          letterSpacing: '0.01em',
        }}
      >
        {pageTitle ?? 'Dashboard'}
      </p>

      {/* Right — Brain Dump trigger + avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          className="btn-primary"
          style={{ width: 'auto', padding: '7px 14px', fontSize: '0.8125rem', gap: '6px', minHeight: '34px' }}
          onClick={onOpenBrainDump}
        >
          <IconPencil size={13} color="currentColor" />
          Brain Dump
        </button>

        {/* Avatar */}
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border-emphasis)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontFamily: 'DM Mono, monospace',
              color: 'var(--text-secondary)',
              fontSize: '0.6875rem',
              fontWeight: 500,
            }}
          >
            {initial}
          </span>
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .desktop-topbar { display: none !important; }
        }
      `}</style>
    </header>
  )
}

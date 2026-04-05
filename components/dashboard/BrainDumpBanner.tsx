'use client'

import { IconPencil } from '@/components/ui/Icons'

export default function BrainDumpBanner() {
  function open() {
    window.dispatchEvent(new CustomEvent('brain-dump-open'))
  }

  return (
    <div
      onClick={open}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && open()}
      style={{
        display: 'flex', alignItems: 'center', gap: '16px',
        background: 'var(--surface)',
        borderTop: '1px solid var(--border-subtle)',
        borderRight: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        borderLeft: '3px solid var(--accent-coral)',
        borderRadius: '10px',
        padding: '18px 20px',
        cursor: 'pointer',
        position: 'relative', overflow: 'hidden',
        boxShadow: 'var(--shadow-card)',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
      className="bd-banner"
    >
      {/* Coral right-fade gradient */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: '200px', height: '100%',
        background: 'linear-gradient(90deg, transparent, rgba(156,74,50,0.06))',
        pointerEvents: 'none',
      }} />

      {/* Linen texture */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', zIndex: 0,
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'bn\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23bn)\' opacity=\'0.04\'/%3E%3C/svg%3E")',
        opacity: 0.45,
      }} />

      {/* Icon box */}
      <div style={{
        width: '40px', height: '40px', borderRadius: '10px',
        background: 'rgba(156,74,50,0.15)',
        border: '1px solid rgba(156,74,50,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, position: 'relative', zIndex: 1,
      }}>
        <IconPencil size={18} color="var(--accent-coral)" />
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.9375rem',
          fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px',
        }}>
          Brain Dump
        </p>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem',
          color: 'var(--text-secondary)',
        }}>
          Type anything — AI parses and routes it to the right Flows automatically
        </p>
      </div>

      {/* CTA button */}
      <button
        onClick={e => { e.stopPropagation(); open() }}
        style={{
          background: 'var(--accent-coral)', color: '#fff', border: 'none',
          borderRadius: '7px', padding: '8px 14px', cursor: 'pointer',
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem', fontWeight: 500,
          whiteSpace: 'nowrap', flexShrink: 0,
          position: 'relative', zIndex: 1,
          boxShadow: '0 2px 12px rgba(156,74,50,0.3)',
          transition: 'transform 0.15s var(--spring), box-shadow 0.15s ease',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.03)' }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)' }}
      >
        Start Dumping →
      </button>

      <style>{`
        .bd-banner:hover { border-top-color: rgba(156,74,50,0.35) !important; border-right-color: rgba(156,74,50,0.35) !important; border-bottom-color: rgba(156,74,50,0.35) !important; box-shadow: 0 0 0 1px rgba(156,74,50,0.12), var(--shadow-card-hover) !important; }
      `}</style>
    </div>
  )
}

'use client'

interface EodDayRowProps {
  date: string
  entryCount: number
  flowCount: number
  hasMissingData: boolean
  isSigned: boolean
  onClick: () => void
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()
}

function WarnIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
      <path d="M7 1.5L12.5 11.5H1.5L7 1.5Z" stroke="var(--accent-amber)" strokeWidth="1.2" strokeLinejoin="round" fill="none" />
      <rect x="6.4" y="5.5" width="1.2" height="3.2" rx="0.6" fill="var(--accent-amber)" />
      <rect x="6.4" y="9.4" width="1.2" height="1.2" rx="0.6" fill="var(--accent-amber)" />
    </svg>
  )
}

export default function EodDayRow({
  date, entryCount, flowCount, hasMissingData, isSigned, onClick,
}: EodDayRowProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background:
          'repeating-linear-gradient(0deg,rgba(200,184,154,0) 0px,rgba(200,184,154,0) 3px,rgba(200,184,154,0.018) 3px,rgba(200,184,154,0.018) 4px),' +
          'var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '8px',
        padding: '12px 14px',
        cursor: 'pointer',
        opacity: isSigned ? 0.6 : 1,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = 'translateY(-1px)'
        el.style.boxShadow = '0 0 8px rgba(184,137,58,0.3)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = 'translateY(0)'
        el.style.boxShadow = 'none'
      }}
    >
      {/* Top row: date + status chip */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '14px',
          color: 'var(--text-primary)',
          fontWeight: 500,
        }}>
          {formatDate(date)}
        </span>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '9px',
          letterSpacing: '0.06em',
          color: isSigned ? 'var(--accent-grass)' : 'var(--accent-coral)',
          background: 'var(--surface-elevated)',
          border: `1px solid ${isSigned ? 'var(--accent-grass)' : 'var(--accent-coral)'}`,
          borderRadius: '4px',
          padding: '2px 6px',
          flexShrink: 0,
        }}>
          {isSigned ? 'SIGNED' : 'UNSIGNED'}
        </span>
      </div>

      {/* Bottom row: counts + warning */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '10px',
          color: 'var(--text-tertiary)',
          letterSpacing: '0.03em',
        }}>
          {entryCount} {entryCount === 1 ? 'entry' : 'entries'} · {flowCount} {flowCount === 1 ? 'flow' : 'flows'}
        </span>
        {hasMissingData && !isSigned && <WarnIcon />}
      </div>
    </div>
  )
}

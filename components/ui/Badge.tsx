import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  color?: string        // CSS var or hex, e.g. 'var(--accent-coral)'
  style?: React.CSSProperties
}

export default function Badge({ children, color = 'var(--accent-teal)', style }: BadgeProps) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1px 7px',
      borderRadius: '20px',
      fontFamily: 'DM Mono, monospace',
      fontSize: '0.625rem',
      fontWeight: 500,
      letterSpacing: '0.04em',
      background: `color-mix(in srgb, ${color} 15%, transparent)`,
      border: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
      color,
      whiteSpace: 'nowrap',
      ...style,
    }}>
      {children}
    </span>
  )
}

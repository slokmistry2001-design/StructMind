'use client'

import React from 'react'

interface FeatureCardProps {
  title: string
  accent?: string
  children: React.ReactNode
}

export default function FeatureCard({ title, accent = 'var(--accent-coral)', children }: FeatureCardProps) {
  return (
    <div style={{
      background: `
        repeating-linear-gradient(
          0deg,
          rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
          rgba(200,184,154,0.016) 3px, rgba(200,184,154,0.016) 4px
        ),
        linear-gradient(160deg, rgba(255,255,255,0.018) 0%, transparent 60%),
        var(--surface)
      `,
      border: '1px solid var(--border-subtle)',
      borderLeft: `3px solid ${accent}`,
      borderRadius: '10px',
      padding: '20px 22px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)',
      marginBottom: '16px',
      transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1)',
    }}
    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.01)' }}
    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)' }}
    >
      <h3 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: '1.25rem',
        fontWeight: 500,
        color: accent,
        marginBottom: '12px',
        lineHeight: 1.2,
      }}>
        {title}
      </h3>
      {children}
    </div>
  )
}

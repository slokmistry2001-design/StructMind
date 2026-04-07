import React from 'react'

interface KpiCardProps {
  label: string
  value: string
  sub?: React.ReactNode
  accent: string        // CSS var e.g. 'var(--accent-teal)'
  progress?: number     // 0–100
  icon?: React.ReactNode
}

export default function KpiCard({ label, value, sub, accent, progress, icon }: KpiCardProps) {
  return (
    <div className="kpi-card" style={{ '--kpi-accent': accent } as React.CSSProperties}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span className="kpi-label">{label}</span>
        {icon && <span className="kpi-icon">{icon}</span>}
      </div>

      {/* Big number */}
      <p className="kpi-value">{value}</p>

      {/* Sub text */}
      {sub && <div className="kpi-sub">{sub}</div>}

      {/* Micro progress bar */}
      {progress !== undefined && (
        <div className="kpi-bar-track">
          <div className="kpi-bar-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      )}

    </div>
  )
}

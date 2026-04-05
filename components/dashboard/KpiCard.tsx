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

      <style>{`
        .kpi-card {
          background:
            linear-gradient(160deg, rgba(255,255,255,0.025) 0%, transparent 60%),
            var(--surface);
          border: 1px solid var(--border-subtle);
          border-top: 2px solid var(--kpi-accent);
          border-radius: 12px;
          padding: 22px 14px;
          box-shadow: var(--shadow-card);
          transition: transform 0.2s var(--spring), box-shadow 0.2s var(--ease-out), border-color 0.15s ease;
          position: relative;
          overflow: hidden;
          cursor: default;
        }
        .kpi-card::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          z-index: 0;
          background: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='kn'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23kn)' opacity='0.04'/%3E%3C/svg%3E");
          opacity: 0.4;
        }
        .kpi-card > * { position: relative; z-index: 1; }
        .kpi-card:hover {
          transform: translateY(-2px) scale(1.01);
          box-shadow: 0 8px 40px color-mix(in srgb, var(--kpi-accent) 25%, rgba(0,0,0,0.45));
          border-color: color-mix(in srgb, var(--kpi-accent) 40%, var(--border-subtle));
        }
        .kpi-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.65rem;
          font-weight: 500;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #8A7660;
        }
        .kpi-icon {
          color: var(--kpi-accent);
          display: flex;
          align-items: center;
          opacity: 0.8;
        }
        .kpi-value {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.9rem;
          font-weight: 600;
          color: var(--text-primary);
          line-height: 1;
          margin-bottom: 4px;
        }
        .kpi-sub {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.72rem;
          font-weight: 400;
          color: #8A7660;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .kpi-bar-track {
          height: 3px;
          background: rgba(255,255,255,0.06);
          border-radius: 2px;
          overflow: hidden;
          margin-top: 10px;
        }
        .kpi-bar-fill {
          height: 100%;
          background: var(--kpi-accent);
          border-radius: 2px;
          transition: width 0.6s var(--ease-out);
          opacity: 0.85;
        }
      `}</style>
    </div>
  )
}

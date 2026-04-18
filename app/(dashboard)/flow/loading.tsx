export default function FlowLoading() {
  return (
    <div style={{ maxWidth: '1100px' }}>

      {/* Back link skeleton */}
      <div style={{ marginBottom: '24px' }}>
        <div className="skel" style={{ width: '90px', height: '10px', borderRadius: '4px', marginBottom: '20px' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div className="skel" style={{ width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0 }} />
          <div>
            <div className="skel" style={{ width: '160px', height: '20px', borderRadius: '5px', marginBottom: '8px' }} />
            <div className="skel" style={{ width: '110px', height: '10px', borderRadius: '4px' }} />
          </div>
        </div>
      </div>

      {/* KPI row */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '8px', marginBottom: '28px',
      }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skel" style={{ height: '84px', borderRadius: '10px' }} />
        ))}
      </div>

      {/* Section label */}
      <div className="skel" style={{ width: '80px', height: '9px', borderRadius: '4px', marginBottom: '12px' }} />

      {/* Content cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skel" style={{
            height: `${i === 0 ? 96 : 72}px`,
            borderRadius: '10px',
          }} />
        ))}
      </div>

      <style>{`
        .skel {
          background: linear-gradient(
            90deg,
            var(--border-subtle) 0%,
            var(--surface-elevated) 50%,
            var(--border-subtle) 100%
          );
          background-size: 200% 100%;
          animation: shimmer 1.4s ease infinite;
        }
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @media (max-width: 640px) {
          .skel-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  )
}

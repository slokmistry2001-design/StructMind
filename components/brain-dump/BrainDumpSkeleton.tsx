export default function BrainDumpSkeleton() {
  return (
    <div className="brain-dump-skeleton" aria-label="Processing your dump…" role="status">
      <div className="skeleton-bar" style={{ width: '60%' }} />
      <div className="skeleton-bar" style={{ width: '80%', animationDelay: '0.15s' }} />
      <div className="skeleton-bar" style={{ width: '45%', animationDelay: '0.3s' }} />
      <style>{`
        .brain-dump-skeleton {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 8px 0;
        }
        .skeleton-bar {
          height: 14px;
          border-radius: 6px;
          background: var(--surface-elevated);
          background-image: linear-gradient(
            90deg,
            var(--surface-elevated) 0%,
            var(--border-emphasis) 40%,
            var(--surface-elevated) 80%
          );
          background-size: 200% 100%;
          animation: skeleton-shimmer 1.4s ease-in-out infinite;
        }
        @keyframes skeleton-shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

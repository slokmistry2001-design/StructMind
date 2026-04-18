interface ComponentPreviewProps {
  src?: string
  alt?: string
  caption?: string
  aspectRatio?: string
}

export default function ComponentPreview({
  src,
  alt = '',
  caption,
  aspectRatio = '16/9',
}: ComponentPreviewProps) {
  return (
    <figure style={{ margin: '0 0 6px' }}>
      <div style={{
        border: '1px solid var(--border-emphasis)',
        borderRadius: '10px',
        overflow: 'hidden',
        boxShadow: '0 4px 24px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)',
        aspectRatio,
        background: 'var(--surface)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          /* Placeholder when screenshot not yet provided */
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: '10px', padding: '24px', textAlign: 'center',
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--border-emphasis)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <span style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.5625rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--text-tertiary)',
            }}>
              {caption ?? 'Screenshot coming soon'}
            </span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.5625rem',
          letterSpacing: '0.06em',
          color: 'var(--text-tertiary)',
          marginTop: '8px',
          paddingLeft: '4px',
        }}>
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

'use client'

import { useRouter } from 'next/navigation'

export default function HtuBackButton() {
  const router = useRouter()
  return (
    <button
      onClick={() => router.back()}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '0.875rem',
        color: 'var(--text-secondary)',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        minHeight: '44px',
        padding: '0 8px',
        marginLeft: '-8px',
        borderRadius: '8px',
        transition: 'color 0.15s ease',
        WebkitTapHighlightColor: 'transparent',
      }}
      aria-label="Go back"
    >
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
        <path d="M13 4l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Back
    </button>
  )
}

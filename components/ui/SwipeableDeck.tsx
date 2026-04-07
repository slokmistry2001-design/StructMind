'use client'

import { useEffect, useRef, useState } from 'react'

interface DeckCard {
  label: string
  content: React.ReactNode
}

interface Props {
  cards: DeckCard[]
  defaultIndex?: number
}

export default function SwipeableDeck({ cards, defaultIndex = 0 }: Props) {
  const [activeIndex, setActiveIndex] = useState(defaultIndex)
  const [cardWidth, setCardWidth] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef(0)
  const n = cards.length
  const GAP = 8

  useEffect(() => {
    function measure() {
      if (containerRef.current) {
        // 32px reserved so next card peeks ~8% on the right
        setCardWidth(containerRef.current.getBoundingClientRect().width - 32)
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
  }

  function onTouchEnd(e: React.TouchEvent) {
    const delta = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(delta) < 40) return
    if (delta > 0) setActiveIndex(i => (i + 1) % n)
    else setActiveIndex(i => (i - 1 + n) % n)
  }

  const offset = cardWidth > 0 ? -(activeIndex * (cardWidth + GAP)) : 0

  return (
    <div>
      {/* Track container */}
      <div
        ref={containerRef}
        style={{ overflow: 'hidden', width: '100%' }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          style={{
            display: 'flex',
            gap: `${GAP}px`,
            transform: `translateX(${offset}px)`,
            transition: 'transform 0.32s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            willChange: 'transform',
          }}
        >
          {cards.map((card, i) => (
            <div
              key={i}
              style={{
                flexShrink: 0,
                width: cardWidth > 0 ? `${cardWidth}px` : 'calc(100% - 32px)',
                minHeight: '300px',
                background: 'var(--surface)',
                borderRadius: '12px',
                padding: '16px',
                boxSizing: 'border-box',
                boxShadow: '0 2px 8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)',
                position: 'relative',
              }}
            >
              {/* Linen texture */}
              <svg
                aria-hidden="true"
                style={{
                  position: 'absolute', inset: 0,
                  width: '100%', height: '100%',
                  opacity: 0.07, pointerEvents: 'none',
                  borderRadius: '12px',
                }}
                preserveAspectRatio="xMidYMid slice"
              >
                <filter id={`linen-deck-${i}`}>
                  <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
                <rect width="100%" height="100%" filter={`url(#linen-deck-${i})`} />
              </svg>

              {/* Card content */}
              <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
                {card.content}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Label + dot indicators */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', marginTop: '10px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '11px',
          color: 'var(--text-tertiary)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}>
          {cards[activeIndex].label}
        </span>
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to ${cards[i].label}`}
              style={{
                width: i === activeIndex ? '16px' : '5px',
                height: '5px',
                borderRadius: '3px',
                background: i === activeIndex ? 'var(--accent-coral)' : 'var(--border-emphasis)',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                transition: 'width 0.25s ease, background 0.25s ease',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

'use client'

// Fixed SVG doodle layer — sits behind all content, pointer-events none
// Color: #C8B89A at 4–7% opacity, stroke-based, no fills

const DOODLES = [
  // Barbell
  {
    id: 'barbell',
    path: 'M20,50 L80,50 M28,35 L28,65 M72,35 L72,65 M5,40 L20,40 L20,60 L5,60 M80,40 L95,40 L95,60 L80,60',
    x: 8, y: 12, rotate: -8, scale: 0.9,
  },
  // Basketball court arc
  {
    id: 'court',
    path: 'M0,60 Q50,0 100,60 M0,60 L100,60 M50,60 L50,40 M30,60 A20,20 0 0,1 70,60',
    x: 68, y: 5, rotate: 5, scale: 1.1,
  },
  // Mountain ridge
  {
    id: 'mountain',
    path: 'M0,80 L25,30 L50,55 L70,15 L90,45 L120,80',
    x: 78, y: 52, rotate: -3, scale: 0.85,
  },
  // Open book
  {
    id: 'book',
    path: 'M50,20 L10,30 L10,80 L50,70 L50,20 Z M50,20 L90,30 L90,80 L50,70 L50,20 Z',
    x: 15, y: 58, rotate: 10, scale: 0.8,
  },
  // Music note
  {
    id: 'note',
    path: 'M60,10 L60,70 M60,10 L90,20 M60,70 A18,18 0 1,1 30,70 A18,18 0 1,1 60,70',
    x: 55, y: 28, rotate: -12, scale: 0.7,
  },
  // Compass rose
  {
    id: 'compass',
    path: 'M50,10 L50,90 M10,50 L90,50 M22,22 L78,78 M78,22 L22,78 M50,50 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0',
    x: 82, y: 68, rotate: 15, scale: 0.65,
  },
  // Cricket wickets
  {
    id: 'wickets',
    path: 'M20,20 L20,80 M40,20 L40,80 M60,20 L60,80 M10,20 L70,20 M15,20 L25,20 M35,20 L45,20 M55,20 L65,20',
    x: 38, y: 72, rotate: 6, scale: 0.75,
  },
  // Dumbbell
  {
    id: 'dumbbell',
    path: 'M10,50 L90,50 M10,35 L10,65 M90,35 L90,65 M0,38 L10,38 L10,62 L0,62 M90,38 L100,38 L100,62 L90,62',
    x: 22, y: 35, rotate: 20, scale: 0.6,
  },
]

export default function DoodleBackground() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        opacity: 0,
        animation: 'doodle-fade-in 1.5s ease 0.3s forwards',
      }}
      aria-hidden
    >
      <style>{`
        @keyframes doodle-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: 'absolute', inset: 0 }}
      >
        {DOODLES.map((d) => (
          <g
            key={d.id}
            transform={`translate(${d.x}, ${d.y}) rotate(${d.rotate}) scale(${d.scale / 10})`}
          >
            <path
              d={d.path}
              stroke="#C8B89A"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.55"
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

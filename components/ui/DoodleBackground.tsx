'use client'

// Fixed SVG doodle layer — behind all content, pointer-events none
// Opacity targets the grid level (~3-4%) — subtle texture, not a feature
// All paths drawn in 0-100 local coordinate space, scaled via transform

const DOODLES = [
  {
    id: 'basketball-court',
    x: 62, y: 4, rotate: 4, scale: 0.18,
    // Full court top-down: boundary, center line, center circle,
    // 3-point arcs, keys (paint), free-throw circles, restricted arcs
    path: [
      'M2,5 L98,5 L98,95 L2,95 Z',
      'M2,50 L98,50',
      'M37,50 A13,13 0 1,0 63,50 A13,13 0 1,0 37,50',
      'M2,22 Q42,22 42,50 Q42,78 2,78',
      'M98,22 Q58,22 58,50 Q58,78 98,78',
      'M2,30 L30,30 L30,70 L2,70',
      'M98,30 L70,30 L70,70 L98,70',
      'M18,50 A12,12 0 0,1 42,50',
      'M58,50 A12,12 0 0,1 82,50',
      'M10,50 A4,4 0 0,0 10,50.1',
      'M10,44 A6,6 0 0,0 10,56',
      'M90,44 A6,6 0 0,0 90,56',
      'M2,38 L5,38 M2,62 L5,62 M98,38 L95,38 M98,62 L95,62',
    ].join(' '),
  },
  {
    id: 'barbell',
    x: 4, y: 8, rotate: -7, scale: 0.22,
    // Shaft, collars, 3 weight plates per side, knurling hash marks on grip
    path: [
      'M5,50 L95,50',
      'M19,43 L19,57 M23,43 L23,57',
      'M77,43 L77,57 M81,43 L81,57',
      'M5,40 L5,60 M9,42 L9,58 M13,44 L13,56',
      'M95,40 L95,60 M91,42 L91,58 M87,44 L87,56',
      'M28,46 L28,54 M72,46 L72,54',
      'M32,47 L34,53 M36,47 L38,53 M40,47 L42,53 M44,47 L46,53',
      'M54,47 L56,53 M58,47 L60,53 M62,47 L64,53 M66,47 L68,53',
    ].join(' '),
  },
  {
    id: 'cricket',
    x: 70, y: 52, rotate: 6, scale: 0.17,
    // 3 stumps, bails, crease lines, bat shape, ball with seam
    path: [
      'M32,15 L32,82 M50,15 L50,82 M68,15 L68,82',
      'M32,15 L40,12 L50,15 M50,15 L59,12 L68,15',
      'M18,78 L82,78 M18,22 L82,22',
      'M76,18 L88,18 L91,72 L80,74 Z',
      'M82,18 L82,12 L84,8',
      'M16,48 A7,7 0 1,0 30,48 A7,7 0 1,0 16,48',
      'M18,44 Q23,48 18,52 M28,44 Q23,48 28,52',
    ].join(' '),
  },
  {
    id: 'music-staff',
    x: 8, y: 54, rotate: -3, scale: 0.22,
    // 5 staff lines, treble clef path, 3 notes with stems and flags
    path: [
      'M18,25 L95,25 M18,33 L95,33 M18,41 L95,41 M18,49 L95,49 M18,57 L95,57',
      'M22,65 Q18,52 20,40 Q22,28 26,22 Q30,16 26,12 Q22,8 18,14 Q14,20 20,24 Q26,28 24,32 Q20,38 14,36',
      'M48,41 A5,5 0 1,0 58,41 A5,5 0 1,0 48,41 M58,8 L58,41',
      'M65,33 A5,5 0 1,0 75,33 A5,5 0 1,0 65,33 M75,4 L75,33',
      'M80,41 A5,5 0 1,0 90,41 A5,5 0 1,0 80,41 M90,12 L90,41',
      'M58,8 Q64,12 61,18 M75,4 Q81,8 78,14',
      'M18,25 L18,57',
    ].join(' '),
  },
  {
    id: 'books-stack',
    x: 40, y: 68, rotate: 2, scale: 0.17,
    // 3 stacked books (side view) with page edges, spines, title lines
    path: [
      'M8,80 L92,80 L92,66 L8,66 Z M8,66 L11,63 L95,63 L92,66 M95,63 L95,77 L92,80',
      'M13,78 L13,68 M16,78 L16,68 M19,78 L19,68',
      'M30,73 L72,73 M30,69 L65,69',
      'M14,66 L88,66 L88,53 L14,53 Z M14,53 L17,50 L91,50 L88,53 M91,50 L91,63 L88,66',
      'M19,64 L19,55 M22,64 L22,55',
      'M30,60 L74,60 M30,57 L68,57',
      'M20,53 L80,53 L80,41 L20,41 Z M20,41 L23,38 L83,38 L80,41 M83,38 L83,51 L80,53',
      'M25,51 L25,43 M28,51 L28,43',
      'M35,48 L70,48 M35,44 L62,44',
    ].join(' '),
  },
  {
    id: 'compass-rose',
    x: 78, y: 25, rotate: 10, scale: 0.16,
    // Detailed 8-point compass rose with inner/outer rings, N/S/E/W
    path: [
      'M50,2 L44,44 L50,50 L56,44 Z',
      'M50,98 L44,56 L50,50 L56,56 Z',
      'M2,50 L44,44 L50,50 L44,56 Z',
      'M98,50 L56,44 L50,50 L56,56 Z',
      'M14,14 L45,45 L50,50 L45,50 Z',
      'M86,14 L55,45 L50,50 L55,50 Z',
      'M14,86 L45,55 L50,50 L45,44 Z',
      'M86,86 L55,55 L50,50 L55,44 Z',
      'M35,50 A15,15 0 1,0 65,50 A15,15 0 1,0 35,50',
      'M22,50 A28,28 0 1,0 78,50 A28,28 0 1,0 22,50',
      'M47,2 L47,8 L53,8 L53,2',
      'M47,92 L47,98 L53,98 L53,92',
    ].join(' '),
  },
  {
    id: 'vinyl-record',
    x: 12, y: 34, rotate: -5, scale: 0.16,
    // Vinyl record: outer edge, 4 groove rings, label circle, center hole, label lines
    path: [
      'M5,50 A45,45 0 1,0 95,50 A45,45 0 1,0 5,50',
      'M11,50 A39,39 0 1,0 89,50 A39,39 0 1,0 11,50',
      'M18,50 A32,32 0 1,0 82,50 A32,32 0 1,0 18,50',
      'M25,50 A25,25 0 1,0 75,50 A25,25 0 1,0 25,50',
      'M32,50 A18,18 0 1,0 68,50 A18,18 0 1,0 32,50',
      'M37,50 A13,13 0 1,0 63,50 A13,13 0 1,0 37,50',
      'M48,50 A2,2 0 1,0 52,50 A2,2 0 1,0 48,50',
      'M40,43 L60,43 M40,48 L60,48 M40,53 L60,53 M40,58 L60,58',
    ].join(' '),
  },
  {
    id: 'mountain-ridge',
    x: 55, y: 70, rotate: -2, scale: 0.24,
    // Mountain silhouette with elevation contour lines
    path: [
      'M0,90 L18,45 L28,60 L42,20 L55,38 L65,10 L78,35 L88,22 L100,50 L100,90 Z',
      'M0,75 L12,55 L22,65 L38,38 L50,52 L60,28 L70,45 L80,34 L90,50 L100,68',
      'M0,82 L10,70 L20,75 L35,55 L48,64 L58,42 L68,56 L78,46 L88,60 L100,75',
      'M42,20 L42,10 M65,10 L65,3 M88,22 L88,14',
    ].join(' '),
  },
]

export default function DoodleBackground() {
  if (true) return null
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        opacity: 0,
        animation: 'doodle-fade 2s ease 0.5s forwards',
      }}
    >
      <style>{`
        @keyframes doodle-fade {
          from { opacity: 0; }
          to   { opacity: 0.09; }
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
            transform={`translate(${d.x}, ${d.y}) rotate(${d.rotate}, 0, 0) scale(${d.scale})`}
          >
            <path
              d={d.path}
              stroke="#C8B89A"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
      </svg>
    </div>
  )
}

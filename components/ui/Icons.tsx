import React from 'react'

interface IconProps {
  size?: number
  color?: string
  strokeWidth?: number
}

const defaults = { size: 16, color: 'currentColor', strokeWidth: 1.5 }

function base(props: IconProps) {
  return { ...defaults, ...props }
}

export function IconHealth({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline
        points="1,10 4,10 6,4 8,16 10,8 12,12 14,10 19,10"
        stroke={p.color}
        strokeWidth={p.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconSports({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="8" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M10 2 C12 5, 12 8, 10 10 C8 12, 8 15, 10 18" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <path d="M2 10 L18 10" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconNutrition({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="5" y1="2" x2="5" y2="9" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="8" y1="2" x2="8" y2="9" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="11" y1="2" x2="11" y2="9" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <path d="M5 9 Q8 12 11 9" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="8" y1="11" x2="8" y2="18" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconReading({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 16 L2 13 L2 4 L10 7 L10 16 Z" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinejoin="round" />
      <path d="M10 16 L18 13 L18 4 L10 7 L10 16 Z" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinejoin="round" />
    </svg>
  )
}

export function IconMusic({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="12" y1="3" x2="12" y2="13" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="12" y1="3" x2="18" y2="5" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <circle cx="10" cy="14" r="2.5" stroke={p.color} strokeWidth={p.strokeWidth} />
    </svg>
  )
}

export function IconAcademic({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="10,3 19,8 10,13 1,8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinejoin="round" />
      <path d="M5 10.5 L5 15 Q10 17 15 15 L15 10.5" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <line x1="19" y1="8" x2="19" y2="13" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconWork({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="7" width="16" height="11" rx="2" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M7 7 L7 5 Q7 3 10 3 Q13 3 13 5 L13 7" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="2" y1="12" x2="18" y2="12" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconProjects({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2 L12 8 L10 14" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 2 L6 8 L8 14" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="10" cy="8" rx="4" ry="6" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M6 14 L5 17 L10 16 L15 17 L14 14" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconPeople({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7" cy="6" r="3" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M1 18 Q1 13 7 13 Q13 13 13 18" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <circle cx="14" cy="6" r="2.5" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M12 13 Q16 13 19 15" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconMoney({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="2,14 7,9 11,12 18,5" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="15,5 18,5 18,8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconDashboard({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="7" height="7" rx="1.5" stroke={p.color} strokeWidth={p.strokeWidth} />
      <rect x="11" y="2" width="7" height="7" rx="1.5" stroke={p.color} strokeWidth={p.strokeWidth} />
      <rect x="2" y="11" width="7" height="7" rx="1.5" stroke={p.color} strokeWidth={p.strokeWidth} />
      <rect x="11" y="11" width="7" height="7" rx="1.5" stroke={p.color} strokeWidth={p.strokeWidth} />
    </svg>
  )
}

export function IconPencil({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 17 L7 16 L16 7 L13 4 L4 13 L3 17 Z" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinejoin="round" />
      <line x1="13" y1="4" x2="16" y2="7" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconChart({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="2" y1="2" x2="2" y2="18" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="2" y1="18" x2="18" y2="18" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <rect x="5" y="10" width="3" height="8" stroke={p.color} strokeWidth={p.strokeWidth} />
      <rect x="10" y="6" width="3" height="12" stroke={p.color} strokeWidth={p.strokeWidth} />
      <rect x="15" y="13" width="3" height="5" stroke={p.color} strokeWidth={p.strokeWidth} />
    </svg>
  )
}

export function IconSignOut({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 3 L3 3 L3 17 L8 17" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="13,7 17,10 13,13" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <line x1="8" y1="10" x2="17" y2="10" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconMenu({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="3" y1="6" x2="17" y2="6" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="3" y1="10" x2="17" y2="10" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="3" y1="14" x2="17" y2="14" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconMic({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="7" y="2" width="6" height="9" rx="3" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M4 10 Q4 15 10 15 Q16 15 16 10" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="10" y1="15" x2="10" y2="18" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="7" y1="18" x2="13" y2="18" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconFlame({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2 C10 2 14 6 14 10 C14 12 13 13.5 12 14 C12.5 12 11.5 11 10.5 11.5 C11 9.5 9.5 8 8 9 C7 9.5 6 11 6 13 C6 15.5 7.8 17.5 10 18 C12.5 17.5 15 15 15 12 C15 8 12 4 10 2 Z" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 18 C8 17 7 15.5 7 14 C7 12.5 8 11.5 9 12 C9.5 12.5 9.5 13.5 9 14 C10 14 11 13 11 12 C12 13 12 15 10 18 Z" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconSearch({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8.5" cy="8.5" r="5.5" stroke={p.color} strokeWidth={p.strokeWidth} />
      <line x1="12.5" y1="12.5" x2="17" y2="17" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconBell({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2 Q14 2 15 7 L16 13 L4 13 L5 7 Q6 2 10 2 Z" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinejoin="round" />
      <path d="M8 13 Q8 16 10 16 Q12 16 12 13" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconPlus({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="10" y1="3" x2="10" y2="17" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="3" y1="10" x2="17" y2="10" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconChevronDown({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="5,8 10,13 15,8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconChevronLeft({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="12,5 7,10 12,15" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconChevronRight({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="8,5 13,10 8,15" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconClose({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="4" y1="4" x2="16" y2="16" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="16" y1="4" x2="4" y2="16" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconSettings({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="2.5" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M10 2.5 L10 4 M10 16 L10 17.5 M2.5 10 L4 10 M16 10 L17.5 10 M4.7 4.7 L5.75 5.75 M14.25 14.25 L15.3 15.3 M15.3 4.7 L14.25 5.75 M5.75 14.25 L4.7 15.3" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconHelp({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="8" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M7.5 7.5 C7.5 6.12 8.62 5 10 5 C11.38 5 12.5 6.12 12.5 7.5 C12.5 9 10 10 10 11.5" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <circle cx="10" cy="14" r="0.75" fill={p.color} />
    </svg>
  )
}

export function IconFlows({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="7" y="2" width="6" height="4" rx="1" stroke={p.color} strokeWidth={p.strokeWidth} />
      <line x1="10" y1="6" x2="10" y2="9" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="5" y1="9" x2="15" y2="9" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="5" y1="9" x2="5" y2="12" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <line x1="15" y1="9" x2="15" y2="12" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <rect x="2" y="12" width="6" height="4" rx="1" stroke={p.color} strokeWidth={p.strokeWidth} />
      <rect x="12" y="12" width="6" height="4" rx="1" stroke={p.color} strokeWidth={p.strokeWidth} />
    </svg>
  )
}

export function IconBrainDump({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="12,2 7,10 11,10 8,18 13,8 9,8 12,2" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconBrain({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer brain silhouette — side profile */}
      <path d="M10 4C7.5 4 5.5 5.5 5 7.5C3.5 8 3 9.5 3 11C3 12.5 4 14 5.5 14.5C5.5 15.5 6.2 16.5 7.2 17H12.8C13.8 16.5 14.5 15.5 14.5 14.5C16 14 17 12.5 17 11C17 9.5 16.5 8 15 7.5C14.5 5.5 12.5 4 10 4Z" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinejoin="round" />
      {/* Gyral folds */}
      <path d="M10 5.5C9.5 7 10 8.5 9 10" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <path d="M13.5 7.5C13 9 13.5 10.5 12.5 12" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
      <path d="M6.5 11C7.5 12 9 11.5 9.5 10" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" />
    </svg>
  )
}

export function IconEodCheck({ size, color, strokeWidth }: IconProps = {}) {
  const p = base({ size, color, strokeWidth })
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="7.5" stroke={p.color} strokeWidth={p.strokeWidth} />
      <path d="M6.5 10L8.5 12.5L13.5 7.5" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Map flow name → icon component
export const FLOW_ICONS: Record<string, (props: IconProps) => React.ReactElement> = {
  health:    IconHealth,
  sports:    IconSports,
  nutrition: IconNutrition,
  reading:   IconReading,
  music:     IconMusic,
  academic:  IconAcademic,
  work:      IconWork,
  projects:  IconProjects,
  people:    IconPeople,
  money:     IconMoney,
}

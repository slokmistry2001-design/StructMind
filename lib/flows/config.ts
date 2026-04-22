export type FlowKey =
  | 'health' | 'sports' | 'nutrition' | 'reading' | 'work'
  | 'music' | 'money' | 'journal' | 'people' | 'academic' | 'projects'

export const FLOW_CONFIG: Record<FlowKey, {
  label: string
  isLive: boolean
  accent: string
  route: string
}> = {
  health:    { label: 'Health',    isLive: true,  accent: '#B84A4A', route: '/flow/health' },
  sports:    { label: 'Sports',    isLive: true,  accent: '#C4753A', route: '/flow/sports' },
  nutrition: { label: 'Nutrition', isLive: true,  accent: '#B8A83A', route: '/flow/nutrition' },
  reading:   { label: 'Reading',   isLive: true,  accent: '#8AAA5A', route: '/flow/reading' },
  work:      { label: 'Work',      isLive: true,  accent: '#3A5F8A', route: '/flow/work' },
  music:     { label: 'Music',     isLive: true,  accent: '#3D6B45', route: '/flow/music' },
  money:     { label: 'Money',     isLive: true,  accent: '#7A8AAA', route: '/flow/money' },
  journal:   { label: 'Journal',   isLive: false, accent: '#8A7A4A', route: '/flow/journal' },
  people:    { label: 'People',    isLive: false, accent: '#8A4A6A', route: '/flow/people' },
  academic:  { label: 'Academic',  isLive: false, accent: '#3A8A8A', route: '/flow/academic' },
  projects:  { label: 'Projects',  isLive: false, accent: '#7A4A8A', route: '/flow/projects' },
}

export const LIVE_FLOWS = Object.entries(FLOW_CONFIG)
  .filter(([_, v]) => v.isLive)
  .map(([k]) => k as FlowKey)

export const HIDDEN_FLOWS = Object.entries(FLOW_CONFIG)
  .filter(([_, v]) => !v.isLive)
  .map(([k]) => k as FlowKey)

export const isFlowLive = (flow: string): boolean =>
  FLOW_CONFIG[flow as FlowKey]?.isLive ?? false

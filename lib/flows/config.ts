export type FlowKey =
  | 'health' | 'sports' | 'nutrition' | 'reading' | 'work'
  | 'music' | 'money' | 'journal' | 'people' | 'academic' | 'projects'

export const FLOW_CONFIG: Record<FlowKey, {
  label: string
  isLive: boolean
  accent: string
  bg: string
  sub: string
  route: string
}> = {
  health:    { label: 'Health',    isLive: true,  accent: '#B84A4A', bg: 'rgba(184,74,74,0.12)',   sub: 'Workout · Sleep · Vitals',      route: '/flow/health' },
  sports:    { label: 'Sports',    isLive: true,  accent: '#C4753A', bg: 'rgba(196,117,58,0.12)',  sub: 'Bball · Cricket · Soccer',      route: '/flow/sports' },
  nutrition: { label: 'Nutrition', isLive: true,  accent: '#B8A83A', bg: 'rgba(184,168,58,0.12)', sub: 'Meals · Macros · Water',        route: '/flow/nutrition' },
  reading:   { label: 'Reading',   isLive: true,  accent: '#8AAA5A', bg: 'rgba(138,170,90,0.12)', sub: 'Books · Articles',              route: '/flow/reading' },
  work:      { label: 'Work',      isLive: true,  accent: '#3A5F8A', bg: 'rgba(58,95,138,0.12)',  sub: 'Logs · Wins · Blockers',        route: '/flow/work' },
  music:     { label: 'Music',     isLive: true,  accent: '#3D6B45', bg: 'rgba(61,107,69,0.12)',  sub: 'Songs · Albums · Moods',        route: '/flow/music' },
  money:     { label: 'Money',     isLive: true,  accent: '#7A8AAA', bg: 'rgba(122,138,170,0.12)',sub: 'Expenses · Categories',         route: '/flow/money' },
  journal:   { label: 'Journal',   isLive: false, accent: '#8A7A4A', bg: 'rgba(138,122,74,0.12)', sub: 'Entries · Moods',               route: '/flow/journal' },
  people:    { label: 'People',    isLive: false, accent: '#8A4A6A', bg: 'rgba(138,74,106,0.12)', sub: 'Contacts · Interactions',       route: '/flow/people' },
  academic:  { label: 'Academic',  isLive: false, accent: '#3A8A8A', bg: 'rgba(58,138,138,0.12)', sub: 'Courses · Assignments',         route: '/flow/academic' },
  projects:  { label: 'Projects',  isLive: false, accent: '#7A4A8A', bg: 'rgba(122,74,138,0.12)', sub: 'Milestones · Logs',             route: '/flow/projects' },
}

export const LIVE_FLOWS = Object.entries(FLOW_CONFIG)
  .filter(([_, v]) => v.isLive)
  .map(([k]) => k as FlowKey)

export const HIDDEN_FLOWS = Object.entries(FLOW_CONFIG)
  .filter(([_, v]) => !v.isLive)
  .map(([k]) => k as FlowKey)

export const isFlowLive = (flow: string): boolean =>
  FLOW_CONFIG[flow as FlowKey]?.isLive ?? false

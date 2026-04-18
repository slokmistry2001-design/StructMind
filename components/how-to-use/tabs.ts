export const TABS = [
  { key: 'start-here',  label: 'Start Here',   icon: '◎' },
  { key: 'brain-dump',  label: 'Brain Dump',   icon: '◉' },
  { key: 'dashboard',   label: 'Dashboard',    icon: '⊡' },
  { key: 'flows',       label: 'The 10 Flows', icon: '⊞' },
  { key: 'eod-signoff', label: 'EOD Sign-off', icon: '✓' },
  { key: 'sidebar',     label: 'Sidebar',      icon: '☰' },
  { key: 'settings',    label: 'Settings',     icon: '⚙' },
  { key: 'tips',        label: 'Tips & FAQ',   icon: '?' },
] as const

export type TabKey = (typeof TABS)[number]['key']

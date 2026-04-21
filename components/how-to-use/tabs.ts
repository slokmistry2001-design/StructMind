export const TABS = [
  { key: 'start-here',  label: 'Start Here'   },
  { key: 'brain-dump',  label: 'Brain Dump'   },
  { key: 'dashboard',   label: 'Dashboard'    },
  { key: 'flows',       label: 'The 10 Flows' },
  { key: 'eod-signoff', label: 'EOD Sign-off' },
  { key: 'sidebar',     label: 'Sidebar'      },
  { key: 'settings',    label: 'Settings'     },
  { key: 'tips',        label: 'Tips & FAQ'   },
] as const

export type TabKey = (typeof TABS)[number]['key']

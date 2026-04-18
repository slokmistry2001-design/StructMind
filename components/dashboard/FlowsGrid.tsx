'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { itemVariants } from '@/lib/motion'
import {
  IconHealth, IconSports, IconNutrition, IconReading,
  IconMusic, IconAcademic, IconWork, IconProjects, IconPeople, IconMoney,
} from '@/components/ui/Icons'

const FLOWS_GRID = [
  { key: 'health',    name: 'Health',    path: '/flow/health',    color: '#B84A4A', bg: 'rgba(184,74,74,0.12)',   Icon: IconHealth,    sub: 'Workout · Sleep · Vitals' },
  { key: 'sports',    name: 'Sports',    path: '/flow/sports',    color: '#C4753A', bg: 'rgba(196,117,58,0.12)',  Icon: IconSports,    sub: 'Bball · Cricket · Soccer' },
  { key: 'nutrition', name: 'Nutrition', path: '/flow/nutrition', color: '#B8A83A', bg: 'rgba(184,168,58,0.12)', Icon: IconNutrition, sub: 'Meals · Macros · Water' },
  { key: 'reading',   name: 'Reading',   path: '/flow/reading',   color: '#8AAA5A', bg: 'rgba(138,170,90,0.12)', Icon: IconReading,   sub: 'Books · Articles' },
  { key: 'music',     name: 'Music',     path: '/flow/music',     color: '#3D6B45', bg: 'rgba(61,107,69,0.12)',  Icon: IconMusic,     sub: 'Listening · Concerts' },
  { key: 'academic',  name: 'Academic',  path: '/flow/academic',  color: '#3A8A8A', bg: 'rgba(58,138,138,0.12)', Icon: IconAcademic,  sub: 'MHA · Notes' },
  { key: 'work',      name: 'Work',      path: '/flow/work',      color: '#3A5F8A', bg: 'rgba(58,95,138,0.12)',  Icon: IconWork,      sub: 'Logs · Wins · Blockers' },
  { key: 'projects',  name: 'Projects',  path: '/flow/projects',  color: '#7A4A8A', bg: 'rgba(122,74,138,0.12)', Icon: IconProjects,  sub: 'Active · Backlog' },
  { key: 'people',    name: 'People',    path: '/flow/people',    color: '#8A4A6A', bg: 'rgba(138,74,106,0.12)', Icon: IconPeople,    sub: 'Contacts · Interactions' },
  { key: 'money',     name: 'Money',     path: '/flow/money',     color: '#7A8AAA', bg: 'rgba(122,138,170,0.12)', Icon: IconMoney,    sub: 'Income · Expenses · Goals' },
]

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
}

export default function FlowsGrid({ flowStreaks }: { flowStreaks: Record<string, number> }) {
  return (
    <motion.div
      className="flows-grid"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}
    >
      {FLOWS_GRID.map(({ key, name, path, color, bg, Icon, sub }) => {
        const streakCount = flowStreaks[key] ?? 0
        return (
          <motion.div key={key} variants={itemVariants}>
            <Link
              href={path}
              className="flow-card"
              style={{ '--flow-color': color } as React.CSSProperties}
            >
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                <Icon size={15} color={color} />
              </div>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '3px' }}>
                {name}
              </p>
              <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: 'var(--text-tertiary)', letterSpacing: '0.02em' }}>
                {sub}
              </p>
              {streakCount >= 1 && (
                <div className="flow-streak-badge">{streakCount}d</div>
              )}
            </Link>
          </motion.div>
        )
      })}
    </motion.div>
  )
}

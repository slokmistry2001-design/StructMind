'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { itemVariants } from '@/lib/motion'
import { FLOW_CONFIG, LIVE_FLOWS } from '@/lib/flows/config'
import { FLOW_ICONS } from '@/components/ui/Icons'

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
      {LIVE_FLOWS.map(key => {
        const { label, accent, bg, sub, route } = FLOW_CONFIG[key]
        const Icon = FLOW_ICONS[key]
        const streakCount = flowStreaks[key] ?? 0
        return (
          <motion.div key={key} variants={itemVariants}>
            <Link
              href={route}
              className="flow-card"
              style={{ '--flow-color': accent } as React.CSSProperties}
            >
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                <Icon size={15} color={accent} />
              </div>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '3px' }}>
                {label}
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

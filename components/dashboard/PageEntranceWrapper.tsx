'use client'

import { motion } from 'framer-motion'
import { pageVariants } from '@/lib/motion'

export default function PageEntranceWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial="hidden" animate="visible" variants={pageVariants}>
      {children}
    </motion.div>
  )
}

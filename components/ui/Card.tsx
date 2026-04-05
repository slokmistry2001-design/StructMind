import React from 'react'

interface CardProps {
  children: React.ReactNode
  elevated?: boolean
  interactive?: boolean
  style?: React.CSSProperties
  className?: string
  onClick?: () => void
}

export default function Card({ children, elevated = false, interactive = false, style, className = '', onClick }: CardProps) {
  const base = elevated ? 'card-elevated' : 'card'
  const classes = [base, interactive ? 'card-interactive' : '', className].filter(Boolean).join(' ')
  return (
    <div className={classes} style={style} onClick={onClick}>
      {children}
    </div>
  )
}

import React from 'react'

interface ButtonProps {
  children: React.ReactNode
  variant?: 'coral' | 'ghost'
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  style?: React.CSSProperties
  className?: string
  'aria-label'?: string
}

export default function Button({
  children,
  variant = 'coral',
  onClick,
  disabled,
  type = 'button',
  style,
  className = '',
  'aria-label': ariaLabel,
}: ButtonProps) {
  const cls = variant === 'coral' ? 'btn-primary' : 'btn-ghost'
  return (
    <button
      type={type}
      className={`${cls} ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
      style={style}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}

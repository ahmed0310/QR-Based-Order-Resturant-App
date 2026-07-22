import { motion } from 'framer-motion'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  fullWidth?: boolean
  children: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'bg-clay-500 text-white shadow-sm',
  secondary:
    'border-2 border-clay-500 text-clay-500 bg-transparent',
  ghost: 'text-text-muted bg-transparent',
  danger: 'bg-red-500 text-white',
}

const hoverBg: Record<Variant, string> = {
  primary: 'group-hover:bg-clay-600',
  secondary: 'group-hover:bg-clay-500/5',
  ghost: 'group-hover:text-text-primary',
  danger: 'group-hover:bg-red-600',
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      type="button"
      className={[
        'group relative inline-flex h-[52px] items-center justify-center rounded-pill px-6',
        'text-[15px] font-semibold overflow-hidden',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      whileHover={{ scale: props.disabled ? 1 : 1.02 }}
      whileTap={{ scale: props.disabled ? 1 : 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      {...props}
    >
      <motion.div
        className="absolute inset-0 bg-white/10 rounded-pill opacity-0 group-hover:opacity-100"
        transition={{ duration: 0.3 }}
      />
      <motion.span className="relative z-10">{children}</motion.span>
    </motion.button>
  )
}

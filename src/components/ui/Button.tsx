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
    'bg-gradient-to-r from-warm-amber to-warm-orange text-dark font-medium shadow-warm',
  secondary:
    'border-2 border-warm-amber/60 text-warm-amber bg-dark-card/50 backdrop-blur-sm hover:border-warm-orange',
  ghost: 'text-text-muted hover:text-warm-amber bg-transparent',
  danger: 'bg-gradient-to-r from-red-700 to-red-800 text-white shadow-warm font-medium',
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
        'text-base font-medium overflow-hidden transition-all duration-300',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      whileHover={{ scale: props.disabled ? 1 : 1.05, boxShadow: props.disabled ? 'none' : '0 16px 50px rgba(245, 158, 11, 0.4)' }}
      whileTap={{ scale: props.disabled ? 1 : 0.94 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      {...props}
    >
      <motion.div
        className="absolute inset-0 rounded-pill opacity-0 group-hover:opacity-20"
        style={{ background: variant === 'primary' ? 'white' : 'gold' }}
        transition={{ duration: 0.3 }}
      />
      <motion.span className="relative z-10">{children}</motion.span>
    </motion.button>
  )
}

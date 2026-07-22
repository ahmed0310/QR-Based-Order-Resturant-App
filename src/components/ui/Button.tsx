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
    'bg-gradient-to-r from-jewel-amethyst via-jewel-rose to-accent-primary text-white premium-shadow font-medium shadow-lg',
  secondary:
    'border-2 border-jewel-amethyst/60 text-jewel-amethyst bg-white/10 backdrop-blur-sm hover:border-jewel-rose',
  ghost: 'text-text-muted hover:text-jewel-amethyst bg-transparent',
  danger: 'bg-gradient-to-r from-red-600 to-red-700 text-white premium-shadow font-medium',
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
      whileHover={{ scale: props.disabled ? 1 : 1.05, boxShadow: props.disabled ? 'none' : '0 16px 50px rgba(168, 85, 247, 0.4)' }}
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

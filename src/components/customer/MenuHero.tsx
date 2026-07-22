import { motion } from 'framer-motion'
import type { Restaurant, Table } from '../../types'

interface MenuHeroProps {
  restaurant: Restaurant
  table: Table
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
}

export function MenuHero({ restaurant, table }: MenuHeroProps) {
  return (
    <motion.div
      className="relative w-full overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ type: 'spring', stiffness: 80, damping: 20, delay: 0.05 }}
    >
      {/* Dark Background with Cover Image */}
      <div className="absolute inset-0 bg-dark-surface" />
      <div className="absolute inset-0">
        <img
          src={restaurant.coverUrl}
          alt=""
          className="h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-dark-surface/80 via-dark-surface/70 to-dark-surface" />
      </div>

      {/* Content */}
      <motion.div
        className="relative flex flex-col items-center px-4 md:px-8 py-12 md:py-20 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo */}
        <motion.div
          className="mb-8 md:mb-10"
          variants={itemVariants}
          whileHover={{ scale: 1.1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <div className="h-24 w-24 md:h-28 md:w-28 overflow-hidden rounded-full border-3 border-warm-amber/50 shadow-warm backdrop-blur-xl p-1 bg-dark-card">
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="h-full w-full object-cover rounded-full"
            />
          </div>
        </motion.div>

        {/* Restaurant Name */}
        <motion.h1
          className="font-display text-4xl md:text-5xl font-bold leading-tight text-white mb-2 tracking-tight"
          variants={itemVariants}
        >
          {restaurant.name}
        </motion.h1>

        {/* Decorative Line */}
        <motion.div
          className="w-24 h-1 bg-gradient-to-r from-warm-amber via-warm-orange to-warm-amber mb-6 rounded-full"
          variants={itemVariants}
        />

        {/* Tagline */}
        <motion.p
          className="text-sm md:text-base text-text-muted font-accent italic mb-8"
          variants={itemVariants}
        >
          Experience Fine Dining at Your Table
        </motion.p>

        {/* Table Badge */}
        <motion.div
          className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-warm-amber/15 border border-warm-amber/40 backdrop-blur-xl shadow-warm"
          variants={itemVariants}
          whileHover={{ scale: 1.08 }}
        >
          <motion.span className="w-2 h-2 rounded-full bg-warm-amber animate-pulse" />
          <span className="text-xs md:text-sm font-medium text-warm-amber uppercase tracking-widest">
            {table.label}
          </span>
        </motion.div>
      </motion.div>

      {/* Bottom Accent Glow */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-jewel-amethyst/40 to-transparent blur-sm" />
    </motion.div>
  )
}

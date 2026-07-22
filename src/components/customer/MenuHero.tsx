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
      className="relative w-full overflow-hidden bg-dark-secondary"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ type: 'spring', stiffness: 80, damping: 20, delay: 0.05 }}
    >
      {/* Premium Background with Gradient Overlay */}
      <div className="absolute inset-0">
        <img
          src={restaurant.coverUrl}
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-dark/70 via-dark/80 to-dark-secondary/95" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-secondary via-transparent to-transparent" />
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-accent-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent-gold/3 rounded-full blur-3xl" />

      {/* Content */}
      <motion.div
        className="relative flex flex-col items-center px-4 md:px-8 py-12 md:py-16 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo */}
        <motion.div
          className="mb-6 md:mb-8"
          variants={itemVariants}
          whileHover={{ scale: 1.08 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <div className="h-20 w-20 md:h-24 md:w-24 overflow-hidden rounded-full border-2 border-accent-gold/40 shadow-premium backdrop-blur-sm p-1 bg-white/5">
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="h-full w-full object-cover rounded-full"
            />
          </div>
        </motion.div>

        {/* Restaurant Name */}
        <motion.h1
          className="font-display text-4xl md:text-5xl font-bold leading-tight text-cream-light mb-2 tracking-tight"
          variants={itemVariants}
        >
          {restaurant.name}
        </motion.h1>

        {/* Decorative Line */}
        <motion.div
          className="w-16 h-1 bg-gradient-to-r from-accent-gold/0 via-accent-gold to-accent-gold/0 mb-4"
          variants={itemVariants}
        />

        {/* Tagline */}
        <motion.p
          className="text-sm md:text-base text-cream-secondary font-accent italic mb-6"
          variants={itemVariants}
        >
          Experience Fine Dining at Your Table
        </motion.p>

        {/* Table Badge */}
        <motion.div
          className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-gradient-to-r from-accent-gold/10 to-transparent border border-accent-gold/30 backdrop-blur-sm"
          variants={itemVariants}
          whileHover={{ scale: 1.05, borderColor: 'rgba(212, 175, 55, 0.6)' }}
        >
          <span className="w-2 h-2 rounded-full bg-accent-gold animate-pulse" />
          <span className="text-xs md:text-sm font-medium text-accent-gold uppercase tracking-widest">
            {table.label}
          </span>
        </motion.div>
      </motion.div>

      {/* Bottom Accent */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-gold/30 to-transparent" />
    </motion.div>
  )
}

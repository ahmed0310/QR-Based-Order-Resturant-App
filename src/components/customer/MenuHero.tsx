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
      {/* Rich Gradient Background */}
      <div className="absolute inset-0 gradient-bg" />
      <div className="absolute inset-0 bg-gradient-to-b from-gradient-start/70 via-gradient-mid/60 to-gradient-end/70" />
      
      {/* Cover Image Overlay */}
      <div className="absolute inset-0 opacity-30">
        <img
          src={restaurant.coverUrl}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      {/* Floating Decorative Blobs */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-jewel-amethyst/20 rounded-full blur-3xl float-animation-slow" />
      <div className="absolute bottom-20 right-5 w-80 h-80 bg-jewel-rose/15 rounded-full blur-3xl float-animation" />
      <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent-primary/10 rounded-full blur-3xl" />

      {/* Content */}
      <motion.div
        className="relative flex flex-col items-center px-4 md:px-8 py-12 md:py-20 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo */}
        <motion.div
          className="mb-8 md:mb-10 blur-glow"
          variants={itemVariants}
          whileHover={{ scale: 1.1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <div className="h-24 w-24 md:h-28 md:w-28 overflow-hidden rounded-full border-3 border-accent-primary/60 glow-effect backdrop-blur-xl p-1 bg-gradient-to-br from-white/10 to-white/5">
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="h-full w-full object-cover rounded-full"
            />
          </div>
        </motion.div>

        {/* Restaurant Name */}
        <motion.h1
          className="font-display text-4xl md:text-5xl font-bold leading-tight text-surface-light mb-3 tracking-tight"
          variants={itemVariants}
        >
          {restaurant.name}
        </motion.h1>

        {/* Decorative Line */}
        <motion.div
          className="w-24 h-1 bg-gradient-to-r from-accent-primary via-jewel-amethyst to-accent-primary mb-6 rounded-full"
          variants={itemVariants}
        />

        {/* Tagline */}
        <motion.p
          className="text-sm md:text-base text-surface-light/90 font-accent italic mb-8"
          variants={itemVariants}
        >
          Experience Fine Dining at Your Table
        </motion.p>

        {/* Table Badge */}
        <motion.div
          className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-accent-primary/20 via-jewel-amethyst/15 to-jewel-rose/10 border border-accent-primary/40 backdrop-blur-xl glow-effect"
          variants={itemVariants}
          whileHover={{ scale: 1.08 }}
        >
          <motion.span className="w-2 h-2 rounded-full bg-accent-primary animate-pulse" />
          <span className="text-xs md:text-sm font-medium text-accent-primary uppercase tracking-widest">
            {table.label}
          </span>
        </motion.div>
      </motion.div>

      {/* Bottom Accent Glow */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-jewel-amethyst/40 to-transparent blur-sm" />
    </motion.div>
  )
}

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
      className="relative mx-4 overflow-hidden rounded-[28px] bg-forest-700 shadow-warm"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 80, damping: 20, delay: 0.05 }}
    >
      <img
        src={restaurant.coverUrl}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-40"
      />
      <motion.div
        className="relative flex flex-col items-center px-6 pb-8 pt-10 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="mb-3 h-16 w-16 overflow-hidden rounded-full border-2 border-white/30 shadow-lg"
          variants={itemVariants}
          whileHover={{ scale: 1.08, borderColor: 'rgba(255, 255, 255, 0.5)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <img
            src={restaurant.logoUrl}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
        </motion.div>
        <motion.h1
          className="font-display text-[28px] font-bold leading-tight text-white"
          variants={itemVariants}
        >
          {restaurant.name}
        </motion.h1>
        <motion.p
          className="mt-1 text-sm text-white/70"
          variants={itemVariants}
        >
          Scan · Browse · Order in seconds
        </motion.p>
        <motion.span
          className="mt-4 rounded-pill bg-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          variants={itemVariants}
          whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.25)' }}
        >
          {table.label}
        </motion.span>
      </motion.div>
    </motion.div>
  )
}

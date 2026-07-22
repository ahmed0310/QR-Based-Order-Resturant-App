import { motion } from 'framer-motion'
import type { Category } from '../../types'

interface CategoryTabsProps {
  categories: Category[]
  activeId: string
  onChange: (id: string) => void
}

export function CategoryTabs({
  categories,
  activeId,
  onChange,
}: CategoryTabsProps) {
  return (
    <motion.div
      className="scrollbar-hide flex gap-2 md:gap-3 overflow-x-auto pb-4"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.15 }}
    >
      {categories.map((cat, index) => {
        const isActive = cat.id === activeId
        return (
          <motion.button
            key={cat.id}
            type="button"
            onClick={() => onChange(cat.id)}
            className={[
              'relative shrink-0 rounded-pill px-5 md:px-6 py-2.5 md:py-3 text-sm md:text-base font-medium',
              'transition-all duration-300 whitespace-nowrap',
              isActive
                ? 'text-cream-light'
                : 'text-text-muted hover:text-text-primary',
            ].join(' ')}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, type: 'spring', stiffness: 100 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isActive && (
              <motion.div
                className="absolute inset-0 rounded-pill bg-gradient-to-r from-accent-gold to-accent-gold/70 -z-10"
                layoutId="activeTab"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
            {!isActive && (
              <motion.div
                className="absolute inset-0 rounded-pill border border-cream-secondary -z-10"
                transition={{ duration: 0.3 }}
              />
            )}
            <span className="relative z-10">{cat.name}</span>
          </motion.button>
        )
      })}
    </motion.div>
  )
}

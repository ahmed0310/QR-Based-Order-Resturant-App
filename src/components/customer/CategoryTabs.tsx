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
      className="scrollbar-hide flex gap-2 overflow-x-auto px-4 pb-1"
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
              'h-9 shrink-0 rounded-pill px-4 text-sm font-medium',
              isActive
                ? 'bg-forest-700 text-white shadow-sm'
                : 'bg-white text-text-muted hover:text-text-primary hover:shadow-sm',
            ].join(' ')}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, type: 'spring', stiffness: 100 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={isActive ? { scale: 1.02 } : { scale: 1 }}
          >
            {isActive && (
              <motion.div
                className="absolute inset-0 rounded-pill bg-forest-700"
                layoutId="activeTab"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
            <span className="relative z-10">{cat.name}</span>
          </motion.button>
        )
      })}
    </motion.div>
  )
}

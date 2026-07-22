import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import type { FoodItem } from '../../types'
import { formatPrice } from '../../utils/formatPrice'

interface ItemCardProps {
  item: FoodItem
  currency: string
  onSelect: (item: FoodItem) => void
  onQuickAdd?: (item: FoodItem) => void
}

export function ItemCard({ item, currency, onSelect, onQuickAdd }: ItemCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      onClick={() => onSelect(item)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={!item.isAvailable}
      className={[
        'group flex w-full flex-col overflow-hidden rounded-3xl bg-dark-card text-left',
        'border border-dark-secondary shadow-card transition-all duration-500',
        'hover:shadow-premium hover:border-warm-amber/30',
        !item.isAvailable ? 'opacity-50' : '',
      ].join(' ')}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-secondary">
        <motion.img
          src={item.imageUrl}
          alt={item.name}
          className="h-full w-full object-cover"
          loading="lazy"
          animate={{ scale: isHovered && item.isAvailable ? 1.12 : 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />

        {/* Dark Overlay on Hover */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-transparent"
          animate={{ opacity: isHovered ? 0.6 : 0.3 }}
          transition={{ duration: 0.3 }}
        />

        {/* Featured Badge */}
        {item.isFeatured && item.isAvailable && (
          <motion.span
            className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-warm-amber to-warm-orange px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-dark shadow-lg"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          >
            ★ Trending
          </motion.span>
        )}

        {/* Unavailable Badge */}
        {!item.isAvailable && (
          <motion.span
            className="absolute inset-0 flex items-center justify-center bg-dark/60 text-sm font-semibold text-cream-light backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Unavailable
          </motion.span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2 p-5 md:p-6">
        <motion.h3
          className="line-clamp-1 text-sm md:text-base font-display font-semibold text-white"
          animate={{ color: isHovered ? '#f59e0b' : '#ffffff' }}
        >
          {item.name}
        </motion.h3>

        <p className="line-clamp-2 text-xs md:text-sm leading-relaxed text-text-muted">
          {item.description}
        </p>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between pt-4 border-t border-dark-secondary">
          <span className="text-sm md:text-base font-accent font-bold text-warm-amber">
            {formatPrice(item.price, currency)}
          </span>
          {item.isAvailable && onQuickAdd && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onQuickAdd(item)
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-warm-amber to-warm-orange text-dark shadow-lg"
              whileHover={{ scale: 1.2, boxShadow: '0 8px 30px rgba(245, 158, 11, 0.4)' }}
              whileTap={{ scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 350, damping: 20 }}
            >
              <Plus className="h-5 w-5" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.button>
  )
}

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
        'group flex w-full flex-col overflow-hidden rounded-radius-card bg-cream text-left',
        'border border-cream-secondary premium-shadow transition-all duration-500',
        'hover:premium-shadow',
        !item.isAvailable ? 'opacity-50' : '',
      ].join(' ')}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-tertiary">
        <motion.img
          src={item.imageUrl}
          alt={item.name}
          className="h-full w-full object-cover"
          loading="lazy"
          animate={{ scale: isHovered && item.isAvailable ? 1.12 : 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />

        {/* Gradient Overlay on Hover */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent"
          animate={{ opacity: isHovered ? 0.6 : 0.3 }}
          transition={{ duration: 0.3 }}
        />

        {/* Featured Badge */}
        {item.isFeatured && item.isAvailable && (
          <motion.span
            className="absolute left-3 top-3 rounded-full bg-accent-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-dark"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          >
            ★ Signature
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
      <div className="flex flex-1 flex-col gap-2 p-4 md:p-5">
        <motion.h3
          className="line-clamp-1 text-sm md:text-base font-display font-semibold text-text-primary"
          animate={{ color: isHovered ? '#d4af37' : '#1a1a1a' }}
        >
          {item.name}
        </motion.h3>

        <p className="line-clamp-2 text-xs md:text-sm leading-relaxed text-text-muted">
          {item.description}
        </p>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-cream-secondary">
          <span className="text-sm md:text-base font-accent font-semibold text-accent-gold">
            {formatPrice(item.price, currency)}
          </span>
          {item.isAvailable && onQuickAdd && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onQuickAdd(item)
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-gold text-dark shadow-md"
              whileHover={{ scale: 1.2, boxShadow: '0 6px 20px rgba(212, 175, 55, 0.4)' }}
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

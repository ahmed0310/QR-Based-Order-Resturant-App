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
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={() => onSelect(item)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={!item.isAvailable}
      className={[
        'group flex w-full flex-col overflow-hidden rounded-card bg-white text-left shadow-card',
        'transition-shadow duration-300 hover:shadow-warm',
        !item.isAvailable ? 'opacity-60' : '',
      ].join(' ')}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-200">
        <motion.img
          src={item.imageUrl}
          alt={item.name}
          className="h-full w-full object-cover"
          loading="lazy"
          animate={{ scale: isHovered && item.isAvailable ? 1.08 : 1 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
        {item.isFeatured && item.isAvailable && (
          <motion.span
            className="absolute left-2 top-2 rounded-pill bg-forest-700 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          >
            Popular
          </motion.span>
        )}
        {!item.isAvailable && (
          <motion.span
            className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-semibold text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Unavailable
          </motion.span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <motion.h3
          className="line-clamp-1 text-sm font-semibold text-text-primary"
          animate={{ color: isHovered ? '#c47b5a' : '#1c1c1c' }}
        >
          {item.name}
        </motion.h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-text-muted">
          {item.description}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-sm font-semibold text-clay-500">
            {formatPrice(item.price, currency)}
          </span>
          {item.isAvailable && onQuickAdd && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onQuickAdd(item)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-clay-500 text-white shadow-sm"
              whileHover={{ scale: 1.15, backgroundColor: '#a8623e' }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Plus className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.button>
  )
}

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
        'group flex w-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-surface via-surface-light to-surface-secondary text-left',
        'border border-border-subtle/60 premium-shadow transition-all duration-500',
        'hover:shadow-glow hover:border-accent-primary/40',
        !item.isAvailable ? 'opacity-50' : '',
      ].join(' ')}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-gradient-start to-gradient-end">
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
          className="absolute inset-0 bg-gradient-to-t from-gradient-mid via-transparent to-transparent"
          animate={{ opacity: isHovered ? 0.5 : 0.2 }}
          transition={{ duration: 0.3 }}
        />

        {/* Featured Badge */}
        {item.isFeatured && item.isAvailable && (
          <motion.span
            className="absolute left-4 top-4 rounded-full bg-gradient-gold px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-dark shadow-lg"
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
      <div className="flex flex-1 flex-col gap-2 p-5 md:p-6">
        <motion.h3
          className="line-clamp-1 text-sm md:text-base font-display font-semibold text-text-primary"
          animate={{ color: isHovered ? '#a855f7' : '#1f2937' }}
        >
          {item.name}
        </motion.h3>

        <p className="line-clamp-2 text-xs md:text-sm leading-relaxed text-text-muted">
          {item.description}
        </p>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between pt-4 border-t border-border-subtle/40">
          <span className="text-sm md:text-base font-accent font-bold bg-gradient-to-r from-accent-primary via-jewel-amethyst to-accent-primary bg-clip-text text-transparent">
            {formatPrice(item.price, currency)}
          </span>
          {item.isAvailable && onQuickAdd && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onQuickAdd(item)
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-jewel-amethyst to-jewel-rose text-white shadow-lg"
              whileHover={{ scale: 1.2, boxShadow: '0 8px 30px rgba(168, 85, 247, 0.4)' }}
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

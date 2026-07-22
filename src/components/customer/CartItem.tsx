import { motion } from 'framer-motion'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { CartItem as CartItemType } from '../../types'
import { cartLineTotal } from '../../store/cartStore'
import { formatPrice } from '../../utils/formatPrice'

interface CartItemProps {
  item: CartItemType
  currency: string
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemove: (id: string) => void
}

export function CartItemRow({
  item,
  currency,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  const [isRemoving, setIsRemoving] = useState(false)

  const handleRemove = () => {
    setIsRemoving(true)
    setTimeout(() => onRemove(item.id), 200)
  }

  return (
    <motion.div
      className="flex gap-3 rounded-card bg-white p-3 shadow-card"
      initial={{ opacity: 1, x: 0 }}
      animate={{ opacity: isRemoving ? 0 : 1, x: isRemoving ? -100 : 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      <motion.img
        src={item.imageUrl}
        alt={item.name}
        className="h-16 w-16 shrink-0 rounded-xl object-cover"
        whileHover={{ scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 400 }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-text-primary">{item.name}</h3>
          <motion.button
            type="button"
            onClick={handleRemove}
            className="text-text-muted hover:text-red-500 transition-colors"
            aria-label="Remove item"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Trash2 className="h-4 w-4" />
          </motion.button>
        </div>
        {item.selectedAddOns.length > 0 && (
          <motion.p
            className="mt-0.5 text-xs text-text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            + {item.selectedAddOns.map((a) => a.name).join(', ')}
          </motion.p>
        )}
        {item.notes && (
          <motion.p
            className="mt-0.5 text-xs italic text-text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            "{item.notes}"
          </motion.p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <motion.div className="flex items-center gap-2 rounded-pill border border-border-warm bg-cream-50 px-1">
            <motion.button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-forest-700 hover:bg-cream-200 transition-colors"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.85 }}
            >
              <Minus className="h-3.5 w-3.5" />
            </motion.button>
            <motion.span
              className="min-w-[1.25rem] text-center text-sm font-semibold"
              key={item.quantity}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {item.quantity}
            </motion.span>
            <motion.button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-forest-700 hover:bg-cream-200 transition-colors"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.85 }}
            >
              <Plus className="h-3.5 w-3.5" />
            </motion.button>
          </motion.div>
          <motion.span
            className="text-sm font-semibold text-clay-500"
            key={item.quantity}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            {formatPrice(cartLineTotal(item), currency)}
          </motion.span>
        </div>
      </div>
    </motion.div>
  )
}

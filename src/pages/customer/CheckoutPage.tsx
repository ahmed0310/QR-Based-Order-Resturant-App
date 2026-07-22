import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CartSummary } from '../../components/customer/CartSummary'
import { Button } from '../../components/ui/Button'
import { demoRestaurant, getTableById } from '../../data/mockData'
import { useCartStore } from '../../store/cartStore'
import { useOrderStore } from '../../store/orderStore'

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
  hidden: { opacity: 0, y: 20 },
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

export function CheckoutPage() {
  const navigate = useNavigate()
  const [instructions, setInstructions] = useState('')
  const [loading, setLoading] = useState(false)

  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const tableId = useCartStore((s) => s.tableId)
  const restaurantId = useCartStore((s) => s.restaurantId)
  const clearCart = useCartStore((s) => s.clearCart)
  const placeOrder = useOrderStore((s) => s.placeOrder)

  const tax = subtotal * demoRestaurant.taxRate
  const total = subtotal + tax
  const table = tableId ? getTableById(tableId) : undefined

  if (!restaurantId || !tableId || items.length === 0) {
    return <Navigate to="/cart" replace />
  }

  const handlePlaceOrder = async () => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))

    const order = placeOrder({
      restaurantId,
      tableId,
      tableNumber: table?.tableNumber ?? 0,
      specialInstructions: instructions || undefined,
      subtotal,
      tax,
      total,
      items: items.map((item) => ({
        foodItemId: item.foodItemId,
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        notes: item.notes,
        selectedAddOns: item.selectedAddOns,
      })),
    })

    clearCart()
    setLoading(false)
    navigate(`/order/${order.id}`)
  }

  return (
    <motion.div
      className="space-y-5 px-4 pt-6 pb-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h1
        className="font-display text-2xl font-bold text-text-primary"
        variants={itemVariants}
      >
        Checkout
      </motion.h1>

      <motion.div
        className="rounded-card bg-white p-4 shadow-card"
        variants={itemVariants}
        whileHover={{ shadow: 'var(--shadow-warm)' }}
      >
        <p className="text-sm text-text-muted">Ordering for</p>
        <p className="font-semibold text-text-primary">
          {table?.label ?? 'Your table'} · {demoRestaurant.name}
        </p>
      </motion.div>

      <motion.div variants={itemVariants}>
        <label
          htmlFor="order-notes"
          className="mb-1.5 block text-[13px] font-medium text-text-primary"
        >
          Special instructions for the kitchen
        </label>
        <motion.textarea
          id="order-notes"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="Any allergies or requests for the whole order..."
          rows={3}
          className="w-full resize-none rounded-2xl border border-border-warm bg-white px-4 py-3 text-sm outline-none transition-all duration-200 focus:border-clay-500 focus:shadow-lg"
          whileFocus={{ boxShadow: '0 0 0 3px rgba(212, 145, 90, 0.1)' }}
        />
      </motion.div>

      <motion.div variants={itemVariants}>
        <CartSummary
          subtotal={subtotal}
          tax={tax}
          total={total}
          currency={demoRestaurant.currency}
          taxRate={demoRestaurant.taxRate}
        />
      </motion.div>

      <motion.div variants={itemVariants}>
        <Button fullWidth onClick={handlePlaceOrder} disabled={loading}>
          {loading ? (
            <motion.span
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
            >
              Placing order…
            </motion.span>
          ) : (
            'Place Order'
          )}
        </Button>
      </motion.div>
    </motion.div>
  )
}

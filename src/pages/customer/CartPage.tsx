import { Link, Navigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { motion } from 'framer-motion'
import { AnimatePresence } from 'framer-motion'
import { CartItemRow } from '../../components/customer/CartItem'
import { CartSummary } from '../../components/customer/CartSummary'
import { Button } from '../../components/ui/Button'
import { demoRestaurant } from '../../data/mockData'
import { useCartStore } from '../../store/cartStore'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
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

export function CartPage() {
  const items = useCartStore((s) => s.items)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const subtotal = useCartStore((s) => s.subtotal())
  const tableId = useCartStore((s) => s.tableId)
  const restaurantId = useCartStore((s) => s.restaurantId)

  const tax = subtotal * demoRestaurant.taxRate
  const total = subtotal + tax

  if (!restaurantId || !tableId) {
    return <Navigate to="/" replace />
  }

  if (items.length === 0) {
    return (
      <motion.div
        className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 20 }}
      >
        <motion.div
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cream-200 text-text-muted"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
        >
          <ShoppingBag className="h-8 w-8" />
        </motion.div>
        <motion.h1
          className="font-display text-xl font-bold text-text-primary"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Your cart is empty
        </motion.h1>
        <motion.p
          className="mt-2 text-sm text-text-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Browse the menu and add something delicious.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <Link to={`/menu/${demoRestaurant.slug}/${tableId}`}>
            <Button>View Menu</Button>
          </Link>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="space-y-4 px-4 pt-6 pb-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h1
        className="font-display text-2xl font-bold text-text-primary"
        variants={itemVariants}
      >
        Your Cart
      </motion.h1>
      <motion.div className="space-y-3" variants={containerVariants} initial="hidden" animate="visible">
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <motion.div key={item.id} variants={itemVariants}>
              <CartItemRow
                item={item}
                currency={demoRestaurant.currency}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            </motion.div>
          ))}
        </AnimatePresence>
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
        <Link to="/checkout">
          <Button fullWidth>Proceed to Checkout</Button>
        </Link>
      </motion.div>
    </motion.div>
  )
}

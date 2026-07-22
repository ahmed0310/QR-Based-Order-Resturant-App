import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { OrderStatusStepper } from '../../components/customer/OrderStatusStepper'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { demoRestaurant } from '../../data/mockData'
import { useOrderStore } from '../../store/orderStore'
import { formatPrice } from '../../utils/formatPrice'
import type { OrderStatus } from '../../types'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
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

export function OrderTrackingPage() {
  const { orderId } = useParams()
  const order = useOrderStore((s) => (orderId ? s.getOrder(orderId) : undefined))
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus)

  // Demo: simulate kitchen progressing the order
  useEffect(() => {
    if (!order || order.status === 'served' || order.status === 'cancelled') return

    const transitions: Partial<
      Record<'pending' | 'preparing' | 'ready', { next: OrderStatus; delay: number }>
    > = {
      pending: { next: 'preparing', delay: 8000 },
      preparing: { next: 'ready', delay: 15000 },
      ready: { next: 'served', delay: 20000 },
    }

    if (
      order.status !== 'pending' &&
      order.status !== 'preparing' &&
      order.status !== 'ready'
    ) {
      return
    }

    const step = transitions[order.status]
    if (!step) return

    const timer = setTimeout(() => {
      updateOrderStatus(order.id, step.next)
    }, step.delay)

    return () => clearTimeout(timer)
  }, [order, updateOrderStatus])

  if (!orderId || !order) {
    return <Navigate to="/" replace />
  }

  const isServed = order.status === 'served'

  return (
    <motion.div
      className="space-y-6 px-4 pt-8 pb-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="text-center" variants={itemVariants}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 100 }}
        >
          <Badge status={order.status} />
        </motion.div>
        <motion.h1
          className="mt-3 font-display text-2xl font-bold text-text-primary"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          Order {order.id}
        </motion.h1>
        <motion.p
          className="mt-1 text-sm text-text-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Table {order.tableNumber} · {demoRestaurant.name}
        </motion.p>
      </motion.div>

      <motion.div
        className="rounded-card bg-white p-6 shadow-card"
        variants={itemVariants}
      >
        <OrderStatusStepper status={order.status} />
      </motion.div>

      {!isServed && (
        <motion.div
          className="text-center"
          variants={itemVariants}
          key="timer"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <p className="text-xs text-text-muted">Estimated wait</p>
          <motion.p
            className="font-display text-4xl font-bold text-text-primary"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
          >
            ~{order.estimatedMinutes} min
          </motion.p>
        </motion.div>
      )}

      {isServed && (
        <motion.div
          className="rounded-card bg-success/10 p-4 text-center border-2 border-success/20"
          variants={itemVariants}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100 }}
          key="served"
        >
          <motion.p
            className="font-semibold text-success"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
          >
            Enjoy your meal!
          </motion.p>
          <motion.p
            className="mt-1 text-sm text-text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            Your order has been served to your table.
          </motion.p>
        </motion.div>
      )}

      <motion.div
        className="rounded-card bg-white p-4 shadow-card"
        variants={itemVariants}
      >
        <h2 className="mb-3 text-sm font-semibold text-text-primary">Order items</h2>
        <motion.ul
          className="space-y-2"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {order.items.map((item, i) => (
            <motion.li
              key={i}
              className="flex justify-between text-sm"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <span>
                {item.quantity}× {item.name}
              </span>
              <span className="text-text-muted">
                {formatPrice(item.unitPrice * item.quantity, demoRestaurant.currency)}
              </span>
            </motion.li>
          ))}
        </motion.ul>
        <motion.div
          className="mt-3 flex justify-between border-t border-border-warm pt-3 font-semibold"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span>Total</span>
          <span className="text-clay-500">
            {formatPrice(order.total, demoRestaurant.currency)}
          </span>
        </motion.div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Link to={`/menu/${demoRestaurant.slug}/${order.tableId}`}>
          <Button variant="secondary" fullWidth>
            Order More
          </Button>
        </Link>
      </motion.div>
    </motion.div>
  )
}

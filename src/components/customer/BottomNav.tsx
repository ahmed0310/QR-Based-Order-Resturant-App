import { NavLink, useParams } from 'react-router-dom'
import { ClipboardList, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCartStore } from '../../store/cartStore'

export function BottomNav() {
  const { restaurantSlug, tableId } = useParams()
  const base = `/menu/${restaurantSlug}/${tableId}`
  const itemCount = useCartStore((s) => s.itemCount())

  const tabs = [
    { to: base, icon: UtensilsCrossed, label: 'Menu', end: true },
    { to: '/cart', icon: ShoppingBag, label: 'Cart', badge: itemCount },
    { to: '/orders', icon: ClipboardList, label: 'Orders' },
  ]

  return (
    <motion.nav 
      className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-3xl bg-dark-surface/90 backdrop-blur-xl border border-dark-secondary shadow-premium"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
    >
      <div className="flex items-center justify-around px-6 py-3 gap-1">
        {tabs.map(({ to, icon: Icon, end, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'relative flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300',
                isActive 
                  ? 'text-warm-amber bg-warm-amber/15' 
                  : 'text-text-muted hover:text-text-primary',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <motion.div 
                  className="relative"
                  animate={{ scale: isActive ? 1.15 : 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                >
                  <Icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 2} />
                  {badge !== undefined && badge > 0 && (
                    <motion.span
                      key={badge}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-warm-orange text-white text-[10px] font-bold"
                    >
                      {badge}
                    </motion.span>
                  )}
                </motion.div>
                <span className="text-xs font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </motion.nav>
  )
}

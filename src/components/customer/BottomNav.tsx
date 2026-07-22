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
      className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full bg-dark-surface/85 backdrop-blur-xl border border-warm-amber/20 shadow-warm h-14"
      style={{ width: 'fit-content', maxWidth: 'calc(100% - 32px)' }}
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
    >
      <div className="flex items-center justify-center h-full px-3 gap-2">
        {tabs.map(({ to, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'relative flex items-center justify-center rounded-full transition-all duration-300',
                'h-10 w-10 flex-shrink-0',
                isActive 
                  ? 'text-white bg-warm-amber/25' 
                  : 'text-text-muted hover:text-white',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <motion.div 
                  className="relative flex items-center justify-center"
                  animate={{ scale: isActive ? 1.1 : 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                >
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
                  {badge !== undefined && badge > 0 && (
                    <motion.span
                      key={badge}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-warm-orange text-dark text-[9px] font-bold"
                    >
                      {badge}
                    </motion.span>
                  )}
                </motion.div>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </motion.nav>
  )
}

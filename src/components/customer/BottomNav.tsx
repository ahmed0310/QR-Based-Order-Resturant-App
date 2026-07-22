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
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-cream-secondary bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex w-full items-center justify-around px-2 md:px-8 pb-[env(safe-area-inset-bottom)] pt-3 md:pt-4 max-w-7xl">
        {tabs.map(({ to, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'relative flex flex-1 flex-col items-center gap-1 py-2 md:py-3 px-2 rounded-lg transition-all duration-300',
                isActive 
                  ? 'text-accent-gold bg-accent-gold/5' 
                  : 'text-text-muted hover:text-text-primary',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <motion.div 
                  className="relative"
                  animate={{ scale: isActive ? 1.1 : 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                >
                  <Icon className="h-6 w-6 md:h-7 md:w-7" strokeWidth={isActive ? 2.5 : 2} />
                  {badge !== undefined && badge > 0 && (
                    <motion.span
                      key={badge}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-gold text-dark px-1 text-[10px] font-bold"
                    >
                      {badge}
                    </motion.span>
                  )}
                </motion.div>
                <span className="text-xs md:text-sm font-medium">{Icon.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-transparent via-accent-gold to-transparent rounded-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

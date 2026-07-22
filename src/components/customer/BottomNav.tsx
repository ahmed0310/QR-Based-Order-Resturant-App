import { NavLink, useParams, useLocation } from 'react-router-dom'
import { ClipboardList, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCartStore } from '../../store/cartStore'
import { useRef, useState, useEffect } from 'react'

export function BottomNav() {
  const { restaurantSlug, tableId } = useParams()
  const location = useLocation()
  const base = `/menu/${restaurantSlug}/${tableId}`
  const itemCount = useCartStore((s) => s.itemCount())
  const [activeIndex, setActiveIndex] = useState(0)
  const navRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const tabs = [
    { to: base, icon: UtensilsCrossed, label: 'Menu', end: true },
    { to: '/cart', icon: ShoppingBag, label: 'Cart', badge: itemCount },
    { to: '/orders', icon: ClipboardList, label: 'Orders' },
  ]

  // Determine active tab
  useEffect(() => {
    const currentPath = location.pathname
    const newIndex = tabs.findIndex(tab => {
      if (tab.end) return currentPath === tab.to
      return currentPath.startsWith(tab.to)
    })
    setActiveIndex(newIndex >= 0 ? newIndex : 0)
  }, [location.pathname])

  // Get positions of active and previous items for morphing line
  const getIndicatorProps = () => {
    if (!navRef.current || itemRefs.current.length === 0) return null
    
    const activeItem = itemRefs.current[activeIndex]
    if (!activeItem) return null
    
    const navRect = navRef.current.getBoundingClientRect()
    const activeRect = activeItem.getBoundingClientRect()
    
    const centerX = activeRect.left - navRect.left + activeRect.width / 2
    const centerY = activeRect.top - navRect.top + activeRect.height / 2
    
    return { centerX, centerY }
  }

  const indicatorProps = getIndicatorProps()

  return (
    <motion.nav 
      ref={navRef}
      className="fixed bottom-6 left-6 right-6 z-40 rounded-3xl bg-dark-surface/70 backdrop-blur-xl border border-dark-secondary/50 shadow-warm h-14"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
    >
      {/* Animated morphing indicator with line connection */}
      {indicatorProps && (
        <>
          {/* Animated glowing circle background */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 rounded-full bg-warm-amber/30 pointer-events-none blur-sm"
            animate={{
              width: 40,
              height: 40,
              left: indicatorProps.centerX - 20,
              top: '50%',
            }}
            transition={{
              type: 'spring',
              stiffness: 250,
              damping: 25,
              mass: 0.6,
            }}
          />
          
          {/* Main indicator circle */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-warm-amber to-warm-orange pointer-events-none"
            animate={{
              width: 40,
              height: 40,
              left: indicatorProps.centerX - 20,
              top: '50%',
              boxShadow: [
                '0 0 0 0 rgba(245, 158, 11, 0.7)',
                '0 0 20px 4px rgba(245, 158, 11, 0.4)',
              ]
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
              mass: 0.7,
            }}
          />
        </>
      )}

      <div className="flex items-center justify-around h-full px-4 gap-3 relative z-10">
        {tabs.map(({ to, icon: Icon, end, badge }, index) => (
          <NavLink
            key={to}
            ref={(el) => {
              itemRefs.current[index] = el
            }}
            to={to}
            end={end}
            className="relative flex items-center justify-center h-10 w-10 flex-shrink-0"
          >
            {({ isActive }) => (
              <>
                <motion.div 
                  className="relative flex items-center justify-center"
                  animate={{ scale: isActive ? 1.1 : 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                >
                  <Icon 
                    className="h-5 w-5 relative z-20" 
                    strokeWidth={isActive ? 2.5 : 2}
                    color={isActive ? '#ffffff' : 'currentColor'}
                  />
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

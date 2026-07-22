import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { CategoryTabs } from '../../components/customer/CategoryTabs'
import { ItemCard } from '../../components/customer/ItemCard'
import { ItemDetailSheet } from '../../components/customer/ItemDetailSheet'
import { MenuHero } from '../../components/customer/MenuHero'
import {
  getCategoriesForRestaurant,
  getFeaturedItems,
  getMenuItemsForRestaurant,
  getRestaurantBySlug,
  getTableById,
} from '../../data/mockData'
import { useCartStore } from '../../store/cartStore'
import type { AddOn, FoodItem } from '../../types'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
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

export function MenuPage() {
  const { restaurantSlug, tableId } = useParams()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [selectedItem, setSelectedItem] = useState<FoodItem | null>(null)
  const setSession = useCartStore((s) => s.setSession)
  const addItem = useCartStore((s) => s.addItem)

  const restaurant = restaurantSlug ? getRestaurantBySlug(restaurantSlug) : undefined
  const table = tableId ? getTableById(tableId) : undefined

  useEffect(() => {
    if (restaurant && table) {
      setSession(restaurant.id, table.id)
    }
  }, [restaurant, table, setSession])

  const categories = useMemo(
    () => (restaurant ? getCategoriesForRestaurant(restaurant.id) : []),
    [restaurant],
  )

  const allItems = useMemo(
    () => (restaurant ? getMenuItemsForRestaurant(restaurant.id) : []),
    [restaurant],
  )

  const featured = useMemo(
    () => (restaurant ? getFeaturedItems(restaurant.id) : []),
    [restaurant],
  )

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return allItems
    return allItems.filter((item) => item.categoryId === activeCategory)
  }, [allItems, activeCategory])

  if (!restaurant || !table) {
    return <Navigate to="/" replace />
  }

  const handleQuickAdd = (item: FoodItem) => {
    addItem({
      foodItemId: item.id,
      name: item.name,
      imageUrl: item.imageUrl,
      unitPrice: item.price,
      quantity: 1,
      selectedAddOns: [],
    })
    toast.success(`${item.name} added to cart`)
  }

  const handleAddFromSheet = (payload: {
    quantity: number
    notes: string
    selectedAddOns: AddOn[]
  }) => {
    if (!selectedItem) return
    addItem({
      foodItemId: selectedItem.id,
      name: selectedItem.name,
      imageUrl: selectedItem.imageUrl,
      unitPrice: selectedItem.price,
      quantity: payload.quantity,
      notes: payload.notes || undefined,
      selectedAddOns: payload.selectedAddOns,
    })
    toast.success(`${selectedItem.name} added to cart`)
  }

  const categoryTabs = [
    { id: 'all', name: 'All', sortOrder: 0, restaurantId: restaurant.id },
    ...categories,
  ]

  return (
    <motion.div
      className="space-y-5 pb-4 pt-2"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <MenuHero restaurant={restaurant} table={table} />
      </motion.div>

      {featured.length > 0 && activeCategory === 'all' && (
        <motion.section
          className="px-4"
          variants={itemVariants}
          key="featured"
          layout
        >
          <motion.h2
            className="mb-3 font-display text-lg font-bold text-text-primary"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            Popular Today
          </motion.h2>
          <motion.div
            className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            {featured.map((item, index) => (
              <motion.div
                key={item.id}
                className="w-[140px] shrink-0"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + index * 0.05 }}
              >
                <motion.button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="w-full overflow-hidden rounded-card bg-white text-left shadow-card"
                  whileHover={{ y: -4, shadow: 'var(--shadow-warm)' }}
                  whileTap={{ scale: 0.95 }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="aspect-square w-full object-cover"
                  />
                  <div className="p-2">
                    <p className="line-clamp-1 text-xs font-semibold">{item.name}</p>
                    <p className="text-xs text-clay-500">
                      {restaurant.currency} {item.price}
                    </p>
                  </div>
                </motion.button>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>
      )}

      <motion.section variants={itemVariants} layout>
        <CategoryTabs
          categories={categoryTabs}
          activeId={activeCategory}
          onChange={setActiveCategory}
        />
        <motion.div
          className="mt-4 grid grid-cols-2 gap-3 px-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          key={activeCategory}
          layout
        >
          {filteredItems.map((item, index) => (
            <motion.div key={item.id} variants={itemVariants}>
              <ItemCard
                item={item}
                currency={restaurant.currency}
                onSelect={setSelectedItem}
                onQuickAdd={handleQuickAdd}
              />
            </motion.div>
          ))}
        </motion.div>
        {filteredItems.length === 0 && (
          <motion.p
            className="px-4 py-8 text-center text-sm text-text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            No items in this category.
          </motion.p>
        )}
      </motion.section>

      <ItemDetailSheet
        item={selectedItem}
        currency={restaurant.currency}
        onClose={() => setSelectedItem(null)}
        onAddToCart={handleAddFromSheet}
      />
    </motion.div>
  )
}

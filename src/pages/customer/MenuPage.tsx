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
      className="min-h-screen bg-gradient-to-br from-surface via-surface-light to-surface-secondary"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Hero Section */}
      <motion.div variants={itemVariants} className="w-full">
        <MenuHero restaurant={restaurant} table={table} />
      </motion.div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl">
        {/* Featured Section */}
        {featured.length > 0 && activeCategory === 'all' && (
          <motion.section
            className="px-4 md:px-8 py-8 md:py-12"
            variants={itemVariants}
            key="featured"
            layout
          >
            {/* Section Header */}
            <motion.div
              className="mb-8 flex items-center gap-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex-1">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-text-primary">
                  Chef&apos;s Signature Dishes
                </h2>
                <p className="mt-1 text-sm text-text-muted">
                  Specially curated selections, expertly prepared
                </p>
              </div>
              <div className="h-1 w-16 bg-gradient-to-r from-accent-gold to-accent-gold/20 rounded-full" />
            </motion.div>

            {/* Featured Items Carousel */}
            <motion.div
              className="flex gap-4 md:gap-6 overflow-x-auto pb-2 scrollbar-hide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              {featured.map((item, index) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="group min-w-[200px] md:min-w-[240px] overflow-hidden rounded-radius-card bg-cream border border-cream-secondary premium-shadow transition-all duration-300"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.15 + index * 0.05 }}
                  whileHover={{ y: -8, boxShadow: 'var(--shadow-premium)' }}
                >
                  <div className="relative aspect-video overflow-hidden bg-dark-tertiary">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent opacity-40" />
                  </div>
                  <div className="p-4">
                    <p className="font-display font-semibold text-text-primary group-hover:text-accent-gold transition-colors">
                      {item.name}
                    </p>
                    <p className="text-xs text-text-muted mt-1 line-clamp-1">
                      {item.description}
                    </p>
                    <p className="font-accent font-bold text-accent-gold mt-3">
                      {restaurant.currency} {item.price}
                    </p>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </motion.section>
        )}

        {/* Divider */}
        <motion.div
          className="px-4 md:px-8"
          variants={itemVariants}
        >
          <div className="h-px bg-gradient-to-r from-transparent via-cream-secondary to-transparent" />
        </motion.div>

        {/* Menu Section */}
        <motion.section
          className="px-4 md:px-8 py-8 md:py-12"
          variants={itemVariants}
          layout
        >
          {/* Section Header */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="font-display text-2xl md:text-3xl font-bold text-text-primary mb-6">
              Our Menu
            </h2>
            {/* Category Tabs */}
            <CategoryTabs
              categories={categoryTabs}
              activeId={activeCategory}
              onChange={setActiveCategory}
            />
          </motion.div>

          {/* Menu Grid */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            key={activeCategory}
            layout
          >
            {filteredItems.map((item) => (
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

          {/* Empty State */}
          {filteredItems.length === 0 && (
            <motion.div
              className="flex flex-col items-center justify-center py-16 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <p className="text-lg font-display text-text-muted">
                No items in this category.
              </p>
              <p className="text-sm text-text-muted mt-2">
                Please select another category or check back later.
              </p>
            </motion.div>
          )}
        </motion.section>
      </div>

      {/* Detail Sheet Modal */}
      <ItemDetailSheet
        item={selectedItem}
        currency={restaurant.currency}
        onClose={() => setSelectedItem(null)}
        onAddToCart={handleAddFromSheet}
      />
    </motion.div>
  )
}

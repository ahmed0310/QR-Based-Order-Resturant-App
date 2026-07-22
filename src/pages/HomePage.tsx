import { useEffect, useRef } from 'react'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Smartphone, QrCode, Zap, ChefHat } from 'lucide-react'
import { demoRestaurant } from '../data/mockData'

export function HomePage() {
  const shouldRedirect = useRef(true)

  useEffect(() => {
    // Auto-redirect to demo restaurant after a brief delay
    const timer = setTimeout(() => {
      if (shouldRedirect.current) {
        shouldRedirect.current = false
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  // Direct navigation to demo menu
  return <Navigate to={`/menu/${demoRestaurant.slug}/table-1`} replace />
}

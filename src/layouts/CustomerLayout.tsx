import { Outlet } from 'react-router-dom'
import { BottomNav } from '../components/customer/BottomNav'

export function CustomerLayout() {
  return (
    <div className="mx-auto min-h-dvh w-full bg-cream">
      <main className="pb-24">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

import { LayoutGrid, QrCode, Star, Store, Utensils, Armchair } from 'lucide-react';
import AdminLayout from './AdminLayout';

const navItems = [
  { path: '/shop/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { path: '/shop/profile', label: 'Shop Profile', icon: Store },
  { path: '/shop/menu', label: 'Menu Items', icon: Utensils },
  { path: '/shop/tables', label: 'Tables', icon: Armchair },
  { path: '/shop/qr-code', label: 'QR Code', icon: QrCode },
  { path: '/shop/feedback', label: 'Feedback & Ratings', icon: Star },
];

const ShopLayout = () => (
  <AdminLayout portal="shop" navItems={navItems} loginPath="/login/shop" roleLabel="Shop Admin" />
);

export default ShopLayout;

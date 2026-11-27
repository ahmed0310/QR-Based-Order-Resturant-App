import { BarChart3, LayoutGrid, PlusCircle, Star, Store, UserPlus } from 'lucide-react';
import AdminLayout from './AdminLayout';

const navItems = [
  { path: '/master/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { path: '/master/shops', label: 'Manage Shops', icon: Store },
  { path: '/master/create-shop', label: 'Create Shop', icon: PlusCircle },
  { path: '/master/create-admin', label: 'Create Admin', icon: UserPlus },
  { path: '/master/feedback', label: 'Feedback & Ratings', icon: Star },
  { path: '/master/sales', label: 'Sales', icon: BarChart3 },
];

const MasterLayout = () => (
  <AdminLayout portal="master" navItems={navItems} loginPath="/login/master" roleLabel="Master Admin" />
);

export default MasterLayout;

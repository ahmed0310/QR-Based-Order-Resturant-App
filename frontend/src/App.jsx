import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MasterLogin from './pages/MasterLogin';
import ShopLogin from './pages/ShopLogin';
import PrivateRoute from './components/PrivateRoute';
import MasterLayout from './components/MasterLayout';
import ShopLayout from './components/ShopLayout';
import MasterDashboard from './pages/master/MasterDashboard';
import ManageShopsPage from './pages/master/ManageShopsPage';
import CreateShop from './pages/master/CreateShop';
import CreateMasterAdmin from './pages/master/CreateMasterAdmin';
import MasterFeedback from './pages/master/MasterFeedback';
import BranchFeedback from './pages/master/BranchFeedback';
import MasterSales from './pages/master/MasterSales';
import ShopDashboard from './pages/shop/ShopDashboard';
import ShopProfile from './pages/shop/ShopProfile';
import ManageMenu from './pages/shop/ManageMenu';
import ManageTables from './pages/shop/ManageTables';
import QRCode from './pages/shop/QRCode';
import ShopFeedback from './pages/shop/ShopFeedback';
import PublicMenu from './pages/public/PublicMenu';
import PublicOrder from './pages/public/PublicOrder';
import CustomerLayout from './pages/customer/CustomerLayout';
import Welcome from './pages/customer/Welcome';
import WaiterCalled from './pages/customer/WaiterCalled';
import MenuHome from './pages/customer/MenuHome';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Orders from './pages/customer/Orders';
import OrderDetail from './pages/customer/OrderDetail';
import Feedback from './pages/customer/Feedback';
import Ludo from './pages/customer/Ludo';
import ScanTable from './pages/customer/ScanTable';

function App() {
  return (
    <Router>
      <Routes>
        {/* Redirect root to master login */}
        <Route path="/" element={<Navigate to="/login/master" replace />} />
        
        {/* Login Routes */}
        <Route path="/login/master" element={<MasterLogin />} />
        <Route path="/login/shop" element={<ShopLogin />} />
        
        {/* Public Routes */}
        <Route path="/menu/:shopId" element={<PublicMenu />} />
        <Route path="/order/:shopId" element={<PublicOrder />} />
        
        {/* In-app QR scanner / table-code entry */}
        <Route path="/scan" element={<ScanTable />} />

        {/* Customer Panel – opened by scanning a table's QR code */}
        <Route path="/table/:qrCode" element={<CustomerLayout />}>
          <Route index element={<Welcome />} />
          <Route path="waiter" element={<WaiterCalled />} />
          <Route path="menu" element={<MenuHome />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:orderId" element={<OrderDetail />} />
          <Route path="orders/:orderId/feedback" element={<Feedback />} />
          <Route path="play" element={<Ludo />} />
          <Route path="*" element={<Navigate to="." replace />} />
        </Route>
        
        {/* Master Admin Routes */}
        <Route
          path="/master"
          element={
            <PrivateRoute allowedRole="master">
              <MasterLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/master/dashboard" replace />} />
          <Route path="dashboard" element={<MasterDashboard />} />
          <Route path="shops" element={<ManageShopsPage />} />
          <Route path="create-shop" element={<CreateShop />} />
          <Route path="create-admin" element={<CreateMasterAdmin />} />
          <Route path="feedback" element={<MasterFeedback />} />
          <Route path="feedback/:shopId" element={<BranchFeedback />} />
          <Route path="sales" element={<MasterSales />} />
        </Route>
        
        {/* Shop Admin Routes */}
        <Route
          path="/shop"
          element={
            <PrivateRoute allowedRole="shop">
              <ShopLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/shop/dashboard" replace />} />
          <Route path="dashboard" element={<ShopDashboard />} />
          <Route path="profile" element={<ShopProfile />} />
          <Route path="menu" element={<ManageMenu />} />
          <Route path="tables" element={<ManageTables />} />
          <Route path="qr-code" element={<QRCode />} />
          <Route path="feedback" element={<ShopFeedback />} />
        </Route>
        
        {/* 404 Route */}
        <Route path="*" element={<div className="min-h-screen flex items-center justify-center bg-background"><h1 className="text-2xl text-foreground">404 - Page Not Found</h1></div>} />
      </Routes>
    </Router>
  );
}

export default App;

import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { ROLES } from './utils/constants';

import AdminLayout from './layouts/AdminLayout';
import BuyerLayout from './layouts/BuyerLayout';

import Landing from './pages/Landing';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AdminCustomers from './pages/admin/Customers';
import AdminUsers from './pages/admin/Users';
import Shop from './pages/buyer/Shop';
import BuyerOrders from './pages/buyer/Orders';
import Addresses from './pages/buyer/Addresses';

export default function App() {
  return (
    <Routes>
      {/* Public marketing landing page (hosts the auth modal) */}
      <Route path="/" element={<Landing />} />

      {/* Legacy /login now opens the modal on the landing page */}
      <Route path="/login" element={<Navigate to="/?signin=1" replace />} />

      {/* Admin area */}
      <Route element={<ProtectedRoute role={ROLES.ADMIN} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
      </Route>

      {/* Buyer area */}
      <Route element={<ProtectedRoute role={ROLES.BUYER} />}>
        <Route element={<BuyerLayout />}>
          <Route path="/shop" element={<Shop />} />
          <Route path="/orders" element={<BuyerOrders />} />
          <Route path="/addresses" element={<Addresses />} />
        </Route>
      </Route>

      {/* Fallback → landing */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import MyOrdersPage from './pages/MyOrdersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Admin
import AdminLoginPage from './admin/AdminLoginPage';
import AdminDashboard from './admin/AdminDashboard';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';
import AdminReturns from './admin/AdminReturns';
import AdminUsers from './admin/AdminUsers';

const UserLayout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontSize: '13px', fontFamily: 'DM Sans, sans-serif', borderRadius: 0 },
              success: { iconTheme: { primary: '#292524', secondary: '#fff' } }
            }}
          />

          <Routes>
            {/* Public user routes */}
            <Route path="/" element={<UserLayout><HomePage /></UserLayout>} />
            <Route path="/about" element={<UserLayout><AboutPage /></UserLayout>} />
            <Route path="/products" element={<UserLayout><ProductsPage /></UserLayout>} />
            <Route path="/products/:id" element={<UserLayout><ProductDetailsPage /></UserLayout>} />
            <Route path="/cart" element={<UserLayout><CartPage /></UserLayout>} />
            <Route path="/login" element={<UserLayout><LoginPage /></UserLayout>} />
            <Route path="/register" element={<UserLayout><RegisterPage /></UserLayout>} />

            {/* Protected user routes */}
            <Route path="/checkout" element={
              <ProtectedRoute>
                <UserLayout><CheckoutPage /></UserLayout>
              </ProtectedRoute>
            } />
            <Route path="/my-orders" element={
              <ProtectedRoute>
                <UserLayout><MyOrdersPage /></UserLayout>
              </ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            {/* Redirect old admin login URL to unified login */}
            <Route path="/admin/login" element={<Navigate to="/login" replace />} />
            <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
            <Route path="/admin/orders"    element={<AdminRoute><AdminOrders /></AdminRoute>} />
            <Route path="/admin/returns"   element={<AdminRoute><AdminReturns /></AdminRoute>} />
            <Route path="/admin/users"     element={<AdminRoute><AdminUsers /></AdminRoute>} />

            {/* Catch-all */}
            <Route path="*" element={
              <UserLayout>
                <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
                  <h2 className="font-display text-4xl font-light text-stone-300 mb-3">404</h2>
                  <p className="text-stone-500 text-sm">Page not found</p>
                </div>
              </UserLayout>
            } />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

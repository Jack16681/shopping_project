import React from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import { StoreProvider } from './context/StoreContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Terms from './pages/Terms'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import ProtectedRoute from './components/ProtectedRoutes'
import { ShopLayout } from './components/ShopLayout'

function StorefrontLayout() {
  return (
    <StoreProvider>
      <ShopLayout />
    </StoreProvider>
  )
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
            <Route element={<StorefrontLayout />}>
              <Route index element={<Home />} />
              <Route path="products" element={<Products />} />
              <Route path="products/:productId" element={<ProductDetails />} />
              <Route path="categories/:category" element={<Products />} />
              <Route path="search" element={<Products />} />
              <Route element={<ProtectedRoute />}>
                <Route path="wishlist" element={<Wishlist />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="cart" element={<Cart />} />
                <Route path="order-confirmation/:orderId" element={<OrderConfirmation />} />
                <Route path="orders" element={<Dashboard />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route path="dashboard" element={<Navigate to="/orders" replace />} />
            </Route>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

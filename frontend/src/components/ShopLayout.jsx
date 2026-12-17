import React, { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import { formatCategoryName, getCategoryOptions } from '../data/products'
import Logo from './Logo'
import './storefront.css'

export function ShopLayout() {
  const [query, setQuery] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const navigate = useNavigate()
  const { cartCount, wishlistItems, productCategories, storeError, clearStoreError } = useStore()
  const { isAuthenticated, logout } = useAuth()
  const categories = getCategoryOptions(productCategories).slice(0, 4)

  const handleLogout = async () => {
    setLogoutError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.response?.data?.message || 'You were signed out locally, but the server could not confirm logout.')
      navigate('/', { replace: true })
    }
  }

  const search = (event) => {
    event.preventDefault()
    const term = query.trim()
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : '/products')
  }

  return (
    <div className="shop-shell">
      <div className="shop-announcement">A little something for your everyday life · Free shipping on orders $75+</div>
      <header className="shop-header">
        <div className="shop-header-main">
          <Link to="/" className="shop-brand" aria-label="ShopHub home">
            <Logo size={36} color="var(--sh-brown)" />
            <span>shophub<span className="brand-period">.</span></span>
          </Link>
          <form className="shop-search" onSubmit={search} role="search">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search products"
              placeholder="Search for something lovely"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>
          <div className="shop-header-actions">
            {isAuthenticated
              ? <button type="button" className="shop-account-button" onClick={handleLogout}>Log out</button>
              : <Link to="/login" aria-label="Sign in">Sign in</Link>}
            {isAuthenticated && <Link to="/orders" className="shop-account-button">Orders</Link>}
            <Link to="/wishlist" className="shop-icon-link" aria-label={`Wishlist, ${wishlistItems.length} items`}>
              ♡ <span className="shop-action-count">{wishlistItems.length}</span>
            </Link>
            <Link to="/cart" className="shop-icon-link" aria-label={`Shopping bag, ${cartCount} items`}>
              ♧ <span className="shop-action-count">{cartCount}</span>
            </Link>
          </div>
        </div>
        <nav className="shop-nav" aria-label="Main navigation">
          <NavLink to="/products">Shop all</NavLink>
          {categories.map((category) => (
            <NavLink key={category.name} to={`/categories/${encodeURIComponent(category.name)}`}>
              {formatCategoryName(category.name)}
            </NavLink>
          ))}
        </nav>
      </header>
      {logoutError && <p className="shop-logout-error" role="status">{logoutError}</p>}
      {storeError && (
        <p className="shop-logout-error" role="alert">
          {storeError} <button type="button" onClick={clearStoreError}>Dismiss</button>
        </p>
      )}
      <main className="shop-main"><Outlet /></main>
      <footer className="shop-footer">
        <Link to="/" className="shop-footer-brand">shophub.</Link>
        <span>Good things for everyday living.</span>
        <Link to="/products">Explore the collection <span aria-hidden="true">→</span></Link>
      </footer>
    </div>
  )
}

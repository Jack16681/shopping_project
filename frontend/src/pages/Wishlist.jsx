import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { CatalogMessage, PageIntro, ProductGrid } from '../components/Storefront'

export default function Wishlist() {
  const {
    productsLoading, productsError, savedProductsLoading, savedProductsError,
    reloadProducts, retrySavedProducts, wishlistItems,
  } = useStore()

  return (
    <div className="wishlist-page">
      <PageIntro
        eyebrow="A place for the maybes and the definitelys"
        title="Your saved things"
        description="Keep the little things you love all in one place."
        count={wishlistItems.length}
      />
      <CatalogMessage
        loading={productsLoading || savedProductsLoading}
        error={productsError}
        onRetry={reloadProducts}
      />
      {savedProductsError && <p className="saved-products-error" role="alert">{savedProductsError} <button type="button" onClick={retrySavedProducts}>Try again</button></p>}
      {!productsLoading && !productsError && (wishlistItems.length
        ? <ProductGrid items={wishlistItems} />
        : <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">♡</span>
          <h2>Nothing saved just yet.</h2>
          <p>Tap the little heart on anything you love and we'll keep it here for you.</p>
          <Link to="/products" className="shop-button">Find something lovely <span aria-hidden="true">→</span></Link>
        </div>)}
    </div>
  )
}

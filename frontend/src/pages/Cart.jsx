import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { CatalogMessage, ProductGrid, ProductImage } from '../components/Storefront'
import { formatPrice, getProductColor, getProductName } from '../data/products'

export default function Cart() {
  const {
    products, productsLoading, productsError, savedProductsLoading, savedProductsError,
    reloadProducts, retrySavedProducts, cartItems, cartSubtotal, updateCartQuantity, removeFromCart,
  } = useStore()
  const shipping = cartSubtotal === 0 || cartSubtotal >= 75 ? 0 : 6
  const savedProductsNotice = savedProductsError && (
    <p className="saved-products-error" role="alert">
      {savedProductsError} <button type="button" onClick={retrySavedProducts}>Try again</button>
    </p>
  )

  if (productsLoading || savedProductsLoading || productsError) {
    return (
      <div className="cart-page">
        <CatalogMessage loading={productsLoading || savedProductsLoading} error={productsError} onRetry={reloadProducts} />
      </div>
    )
  }

  if (!cartItems.length) {
    return (
      <div className="cart-page">
        {savedProductsNotice}
        <div className="empty-state page-empty">
          <span className="empty-state-icon" aria-hidden="true">♧</span>
          <div className="shop-eyebrow">Your bag is taking a breather</div>
          <h1>It's a little empty in here.</h1>
          <p>There's something lovely with your name on it. Go on, have a look around.</p>
          <Link to="/products" className="shop-button">Explore the collection <span aria-hidden="true">→</span></Link>
        </div>
        <section className="shop-section">
          <div className="section-heading"><div><div className="shop-eyebrow">A good place to start</div><h2>Popular right now</h2></div></div>
          <ProductGrid items={products.slice(0, 4)} />
        </section>
      </div>
    )
  }

  return (
    <div className="cart-page">
      {savedProductsNotice}
      <div className="page-intro">
        <div className="shop-eyebrow">Looking good so far</div>
        <div className="page-intro-row"><div><h1>Your shopping bag</h1><p>{cartItems.length} thoughtfully picked {cartItems.length === 1 ? 'thing' : 'things'}.</p></div></div>
      </div>
      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map(({ product, quantity }) => (
            <article className="cart-item" key={product.id}>
              <Link to={`/products/${product.id}`} className={`cart-item-art art-${getProductColor(product)}`} aria-label={getProductName(product)}>
                <ProductImage product={product} alt="" className="cart-product-image" />
              </Link>
              <div className="cart-item-info">
                <div className="cart-item-category">{product.category}</div>
                <Link to={`/products/${product.id}`} className="cart-item-name">{getProductName(product)}</Link>
                <span className="cart-item-unit">{formatPrice(product.price)} each</span>
                <div className="quantity-picker cart-quantity">
                  <button type="button" onClick={() => updateCartQuantity(product.id, quantity - 1)} aria-label={`Decrease ${getProductName(product)} quantity`}>−</button>
                  <span>{quantity}</span>
                  <button type="button" onClick={() => updateCartQuantity(product.id, quantity + 1)} aria-label={`Increase ${getProductName(product)} quantity`}>+</button>
                </div>
              </div>
              <div className="cart-item-end">
                <strong>{formatPrice(product.price * quantity)}</strong>
                <button type="button" className="remove-item" onClick={() => removeFromCart(product.id)}>Remove</button>
              </div>
            </article>
          ))}
          <Link to="/products" className="back-to-shop">← Keep browsing</Link>
        </div>
        <aside className="order-summary">
          <h2>A little summary</h2>
          <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(cartSubtotal)}</strong></div>
          <div className="summary-row"><span>Shipping</span><strong>{shipping ? `$${shipping.toFixed(2)}` : 'On us'}</strong></div>
          {cartSubtotal < 75 && <p className="shipping-hint">You're ${(75 - cartSubtotal).toFixed(2)} away from free shipping.</p>}
          <div className="summary-total"><span>Total</span><strong>{formatPrice(cartSubtotal + shipping)}</strong></div>
          <Link to="/checkout" className="shop-button checkout-button">Continue to checkout <span aria-hidden="true">→</span></Link>
          <p className="secure-note">♡ Secure checkout, happy shopping.</p>
        </aside>
      </div>
    </div>
  )
}

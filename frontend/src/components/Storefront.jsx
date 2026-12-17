import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import {
  formatPrice,
  getProductColor,
  getProductImageUrl,
  getProductName,
  getProductReviewCount,
} from '../data/products'

function ProductImageContent({ product, imageUrl, alt, className }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className={`product-image ${className}`}>
      {imageUrl && !imageFailed
        ? <img src={imageUrl} alt={alt} loading="lazy" onError={() => setImageFailed(true)} />
        : <span aria-hidden="true">{getProductName(product).slice(0, 1)}</span>}
    </div>
  )
}

export function ProductImage({ product, alt = '', className = '' }) {
  const imageUrl = getProductImageUrl(product)
  return (
    <ProductImageContent
      key={imageUrl}
      product={product}
      imageUrl={imageUrl}
      alt={alt}
      className={className}
    />
  )
}

export function ProductCard({ product }) {
  const { addToCart, isWishlisted, toggleWishlist, savedStateLoading } = useStore()
  const saved = isWishlisted(product.id)
  const productName = getProductName(product)

  return (
    <article className="product-card">
      <div className={`product-art art-${getProductColor(product)}`}>
        <Link to={`/products/${product.id}`} className="product-art-link" aria-label={`View ${productName}`}>
          <ProductImage product={product} alt="" className="product-card-image" />
        </Link>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          type="button"
          className={`wishlist-button${saved ? ' is-saved' : ''}`}
          disabled={savedStateLoading}
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
          aria-pressed={saved}
        >
          {saved ? '♥' : '♡'}
        </button>
      </div>
      <div className="product-card-copy">
        <div className="product-card-category">{product.category}</div>
        <div className="product-card-title-row">
          <Link to={`/products/${product.id}`} className="product-card-title">{productName}</Link>
          <span className="product-price">{formatPrice(product.price)}</span>
        </div>
        <div className="product-card-bottom">
          <span className="product-rating">
            {Number.isFinite(product.rating) ? <>★ {product.rating.toFixed(1)}</> : 'No rating'}
            <span> ({getProductReviewCount(product)})</span>
          </span>
          <button
            type="button"
            className="add-quick"
            disabled={savedStateLoading}
            onClick={() => addToCart(product.id)}
          >
            + Add
          </button>
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ items, emptyTitle = 'Nothing here just yet', emptyText = 'Try another search or explore the full collection.' }) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon" aria-hidden="true">✦</span>
        <h2>{emptyTitle}</h2>
        <p>{emptyText}</p>
        <Link to="/products" className="shop-button">Explore all products</Link>
      </div>
    )
  }

  return <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
}

export function CatalogMessage({ loading, error, onRetry }) {
  if (!loading && !error) return null

  return (
    <div className="catalog-message" role={error ? 'alert' : 'status'}>
      <p>{loading ? 'Loading products…' : `We couldn't load products. ${error}`}</p>
      {error && <button type="button" className="shop-button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function PageIntro({ eyebrow, title, description, count }) {
  return (
    <div className="page-intro">
      {eyebrow && <div className="shop-eyebrow">{eyebrow}</div>}
      <div className="page-intro-row">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {count !== undefined && <span className="result-count">{count} {count === 1 ? 'item' : 'items'}</span>}
      </div>
    </div>
  )
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <React.Fragment key={item.label}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {item.to && index !== items.length - 1
            ? <Link to={item.to}>{item.label}</Link>
            : <span aria-current="page">{item.label}</span>}
        </React.Fragment>
      ))}
    </nav>
  )
}

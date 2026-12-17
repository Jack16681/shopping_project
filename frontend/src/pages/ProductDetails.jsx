import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import { useStore } from '../context/StoreContext'
import {
  formatPrice,
  getApiErrorMessage,
  getProductColor,
  getProductName,
  getProductReviewCount,
} from '../data/products'
import { Breadcrumbs, ProductGrid, ProductImage } from '../components/Storefront'

export default function ProductDetails() {
  const { productId } = useParams()
  const {
    products, productsLoading, cacheProduct, addToCart, isWishlisted, toggleWishlist,
    savedStateLoading,
  } = useStore()
  const [requestState, setRequestState] = useState({ key: '', loading: true, product: null, error: '' })
  const [retryKey, setRetryKey] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const navigate = useNavigate()
  const requestKey = `${productId}:${retryKey}`
  const currentRequest = requestState.key === requestKey
    ? requestState
    : { loading: true, product: null, error: '' }

  useEffect(() => {
    const controller = new AbortController()

    api.get(`/v1/products/${encodeURIComponent(productId)}`, { signal: controller.signal })
      .then(({ data }) => {
        if (!data || !data.id) {
          throw new Error('The product endpoint returned an unexpected response.')
        }
        setRequestState({ key: requestKey, loading: false, product: data, error: '' })
        cacheProduct(data)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setRequestState({
            key: requestKey,
            loading: false,
            product: null,
            error: getApiErrorMessage(requestError),
          })
        }
      })

    return () => controller.abort()
  }, [productId, requestKey, cacheProduct])

  if (currentRequest.loading) {
    return <div className="empty-state page-empty" role="status"><p>Loading product details…</p></div>
  }

  const product = currentRequest.product
  const error = currentRequest.error

  if (error || !product) {
    return (
      <div className="empty-state page-empty" role="alert">
        <span className="empty-state-icon" aria-hidden="true">✦</span>
        <h1>We couldn't load that product.</h1>
        <p>{error || 'The product was not found.'}</p>
        <div className="detail-error-actions">
          <button type="button" className="shop-button" onClick={() => setRetryKey((key) => key + 1)}>Try again</button>
          <Link to="/products" className="back-to-shop">Back to the collection</Link>
        </div>
      </div>
    )
  }

  const productName = getProductName(product)
  const productColor = getProductColor(product)
  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4)
  const saved = isWishlisted(product.id)
  const reviewsCount = getProductReviewCount(product)

  return (
    <div className="detail-page">
      <Breadcrumbs items={[
        { label: 'Shop', to: '/products' },
        { label: product.category, to: `/categories/${encodeURIComponent(product.category)}` },
        { label: productName },
      ]} />
      <section className="detail-layout">
        <div className={`detail-art art-${productColor}`}>
          <ProductImage product={product} alt={productName} className="detail-product-image" />
        </div>
        <div className="detail-copy">
          <div className="shop-eyebrow">{product.category}</div>
          <h1>{productName}</h1>
          {product.brand && <div className="detail-brand">{product.brand}</div>}
          <div className="detail-rating">
            {Number.isFinite(product.rating) && <span>★ {product.rating.toFixed(1)}</span>}
            <span>({reviewsCount} {reviewsCount === 1 ? 'review' : 'reviews'})</span>
          </div>
          <div className="detail-price">{formatPrice(product.price)}</div>
          <p className="detail-description">{product.description}</p>
          {product.availabilityStatus && (
            <div className="detail-stock">{product.availabilityStatus}</div>
          )}
          <div className="detail-note"><span aria-hidden="true">✦</span> A thoughtful pick, ready to make your day.</div>
          <div className="detail-actions">
            <div className="quantity-picker" aria-label="Quantity">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">−</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity">+</button>
            </div>
            <button
              type="button"
              className="shop-button detail-add"
              disabled={savedStateLoading}
              onClick={async () => {
                if (await addToCart(product.id, quantity)) navigate('/cart')
              }}
            >
              Add to bag · {formatPrice(product.price * quantity)}
            </button>
            <button
              type="button"
              className={`detail-save${saved ? ' is-saved' : ''}`}
              disabled={savedStateLoading}
              onClick={() => toggleWishlist(product.id)}
              aria-pressed={saved}
            >
              {saved ? '♥ Saved' : '♡ Save'}
            </button>
          </div>
          <div className="detail-delivery">
            <div><span>↗</span><p><strong>Free shipping</strong><br />on orders over $75</p></div>
            <div><span>♡</span><p><strong>A little extra care</strong><br />packed just for you</p></div>
          </div>
        </div>
      </section>
      {!productsLoading && related.length > 0 && (
        <section className="shop-section related-section">
          <div className="section-heading">
            <div><div className="shop-eyebrow">A few more good things</div><h2>You might also love</h2></div>
            <Link to={`/categories/${encodeURIComponent(product.category)}`} className="text-link">More in {product.category} <span aria-hidden="true">→</span></Link>
          </div>
          <ProductGrid items={related} />
        </section>
      )}
    </div>
  )
}

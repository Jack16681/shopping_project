import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { ProductImage } from '../components/Storefront'
import { useAuth } from '../context/AuthContext'
import { formatPrice, getApiErrorMessage } from '../data/products'

const formatDate = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString()
}

const formatAmount = (value) => {
  if (value == null || value === '') return '—'
  const amount = Number(value)
  return Number.isFinite(amount) ? formatPrice(amount) : 'Unavailable'
}

const formatStatus = (status) =>
  String(status || 'UNKNOWN')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())

function OrderDetailField({ label, children }) {
  return (
    <div className="order-detail-field">
      <dt>{label}</dt>
      <dd>{children || '—'}</dd>
    </div>
  )
}

function OrderProductLink({ item, product }) {
  const name = item.title || product?.title || 'Product'
  const content = (
    <>
      <ProductImage product={product || { title: name }} alt="" className="order-product-image" />
      <span className="order-product-copy">
        <strong>{name}</strong>
        <small>Quantity: {item.quantity ?? '—'}</small>
      </span>
    </>
  )

  return item.productId
    ? (
      <Link
        className="order-product-link"
        to={`/products/${encodeURIComponent(item.productId)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </Link>
    )
    : <div className="order-product-link">{content}</div>
}

export default function Dashboard() {
  const { user } = useAuth()
  const userId = user?.id
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [productsById, setProductsById] = useState({})
  const [productsLoading, setProductsLoading] = useState(false)
  const [productsError, setProductsError] = useState('')
  const [productsRetryKey, setProductsRetryKey] = useState(0)

  useEffect(() => {
    if (!userId) {
      setOrders([])
      setError('Your account could not be identified. Please sign in again.')
      setLoading(false)
      return undefined
    }

    const controller = new AbortController()
    setLoading(true)
    setError('')

    api.get(`/v1/orders/get/${encodeURIComponent(userId)}`, { signal: controller.signal })
      .then(({ data }) => {
        if (!Array.isArray(data) || data.some((order) =>
          !order || typeof order.id !== 'string' || !Array.isArray(order.items))) {
          throw new Error('The orders endpoint returned an unexpected response.')
        }
        setOrders(data)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [retryKey, userId])

  const productIds = useMemo(
    () => [...new Set(orders.flatMap((order) =>
      order.items.map((item) => item?.productId).filter((id) => typeof id === 'string' && id)))],
    [orders],
  )

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    if (!productIds.length) {
      setProductsById({})
      setProductsError('')
      setProductsLoading(false)
      return () => { active = false }
    }

    setProductsLoading(true)
    setProductsError('')

    Promise.all(productIds.map(async (id) => {
      try {
        const { data } = await api.get(`/v1/products/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        })
        if (!data || data.id !== id) {
          throw new Error(`The product endpoint returned an unexpected response for ${id}.`)
        }
        return { id, product: data }
      } catch (requestError) {
        return { id, error: getApiErrorMessage(requestError) }
      }
    })).then((results) => {
      if (!active) return
      setProductsById(Object.fromEntries(
        results.filter((result) => result.product).map(({ id, product }) => [id, product]),
      ))
      const failures = results.filter((result) => result.error)
      if (failures.length) {
        setProductsError(
          `Could not load details for ${failures.length} ordered product${failures.length === 1 ? '' : 's'}: ${failures[0].error}`,
        )
      }
    }).finally(() => {
      if (active) setProductsLoading(false)
    })

    return () => {
      active = false
      controller.abort()
    }
  }, [productIds, productsRetryKey])

  const toggleOrder = (orderId) => {
    setExpandedOrderId((current) => current === orderId ? null : orderId)
  }

  return (
    <div className="orders-page">
      <header className="orders-heading">
        <div className="shop-eyebrow">Your purchases</div>
        <div className="page-intro-row">
          <div>
            <h1>Order history</h1>
            <p>Review your orders, items, and delivery details.</p>
          </div>
          {!loading && !error && (
            <span className="result-count">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
          )}
        </div>
      </header>

      {loading && <p className="orders-message" role="status">Loading your orders…</p>}
      {error && (
        <div className="orders-message orders-error" role="alert">
          <p>{error}</p>
          {userId && (
            <button type="button" className="shop-button" onClick={() => setRetryKey((key) => key + 1)}>
              Try again
            </button>
          )}
        </div>
      )}
      {!loading && !error && !orders.length && (
        <div className="orders-empty">
          <h2>No orders yet</h2>
          <p>Orders you place will appear here.</p>
          <Link to="/products" className="shop-button">Explore products</Link>
        </div>
      )}
      {!loading && !error && orders.length > 0 && (
        <>
          {productsError && (
            <p className="orders-product-error" role="alert">
              {productsError}{' '}
              <button type="button" onClick={() => setProductsRetryKey((key) => key + 1)}>
                Retry product images
              </button>
            </p>
          )}
          {productsLoading && <p className="orders-product-loading" role="status">Loading product images…</p>}
          <div className="orders-list">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order.id
              const detailsId = `order-details-${order.id}`
              const address = order.shippingAddress
              const deliveredAt = order.deliveredAt || order.deliveryDate
              const recipientEmail = order.userEmail || order.useerEmail

              return (
                <article className="order-card" key={order.id}>
                  <button
                    type="button"
                    className="order-card-toggle"
                    aria-expanded={isExpanded}
                    aria-controls={detailsId}
                    onClick={() => toggleOrder(order.id)}
                  >
                    <span className="order-card-reference">
                      <small>Order</small>
                      <strong>#{order.id}</strong>
                      <span>Placed {formatDate(order.placedAt)}</span>
                    </span>
                    <span className={`order-status order-status-${String(order.status || 'unknown').toLowerCase()}`}>
                      {formatStatus(order.status)}
                    </span>
                    <span className="order-card-total">
                      <small>Order total</small>
                      <strong>{formatAmount(order.total)}</strong>
                    </span>
                    <span className="order-card-action">{isExpanded ? 'Hide details' : 'View details'} <span aria-hidden="true">{isExpanded ? '−' : '+'}</span></span>
                  </button>

                  <div className="order-card-products">
                    {order.items.map((item, index) => (
                      <OrderProductLink
                        key={`${order.id}-${item.productId || index}`}
                        item={item}
                        product={productsById[item.productId]}
                      />
                    ))}
                  </div>

                  {isExpanded && (
                    <div className="order-detail-panel" id={detailsId}>
                      <section className="order-detail-section">
                        <h2>Items in this order</h2>
                        <div className="order-detail-items">
                          {order.items.map((item, index) => (
                            <div className="order-detail-item" key={`${order.id}-detail-${item.productId || index}`}>
                              <OrderProductLink
                                item={item}
                                product={productsById[item.productId]}
                              />
                              <div className="order-detail-item-price">
                                <span>{formatAmount(item.unitPrice)} each</span>
                                <strong>{formatAmount(item.lineTotal)}</strong>
                              </div>
                              {item.sku && <small className="order-item-sku">SKU: {item.sku}</small>}
                            </div>
                          ))}
                        </div>
                      </section>

                      <div className="order-detail-side">
                        <section className="order-detail-section">
                          <h2>Delivery details</h2>
                          <dl className="order-detail-fields">
                            <OrderDetailField label="Status">{formatStatus(order.status)}</OrderDetailField>
                            <OrderDetailField label="Ordered">{formatDate(order.placedAt)}</OrderDetailField>
                            <OrderDetailField label="Delivered">
                              {deliveredAt
                                ? formatDate(deliveredAt)
                                : order.status === 'DELIVERED'
                                  ? 'Marked delivered; date not provided by the API'
                                  : 'Not delivered yet'}
                            </OrderDetailField>
                            {recipientEmail && <OrderDetailField label="Email">{recipientEmail}</OrderDetailField>}
                          </dl>
                          <h3 className="order-address-heading">Shipping address</h3>
                          {address ? (
                            <address className="order-shipping-address">
                              {address.recipientName && <strong>{address.recipientName}</strong>}
                              {address.addressLine1 && <span>{address.addressLine1}</span>}
                              {address.addressLine2 && <span>{address.addressLine2}</span>}
                              {[address.city, address.state, address.postalCode].filter(Boolean).join(', ') && (
                                <span>{[address.city, address.state, address.postalCode].filter(Boolean).join(', ')}</span>
                              )}
                              {address.country && <span>{address.country}</span>}
                              {address.contactNumber && <span>{address.contactNumber}</span>}
                            </address>
                          ) : <p className="order-shipping-address">No shipping address was saved for this order.</p>}
                        </section>

                        <section className="order-detail-section">
                          <h2>Payment summary</h2>
                          <dl className="order-amount-fields">
                            <OrderDetailField label="Subtotal">{formatAmount(order.subtotal)}</OrderDetailField>
                            <OrderDetailField label="Shipping">{formatAmount(order.shippingFee)}</OrderDetailField>
                            <OrderDetailField label="Discount">{formatAmount(order.discount)}</OrderDetailField>
                            <OrderDetailField label="Tax">{formatAmount(order.tax)}</OrderDetailField>
                            <OrderDetailField label="Platform fee">{formatAmount(order.platformFee)}</OrderDetailField>
                            <OrderDetailField label="Total"><strong>{formatAmount(order.total)}</strong></OrderDetailField>
                          </dl>
                        </section>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

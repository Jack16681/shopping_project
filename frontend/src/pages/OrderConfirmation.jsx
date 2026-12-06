import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice, getProductName } from '../data/products'
import { ProductImage } from '../components/Storefront'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const { lastOrder } = useStore()
  const order = lastOrder?.id === orderId ? lastOrder : null

  if (!order) {
    return (
      <div className="empty-state page-empty">
        <span className="empty-state-icon" aria-hidden="true">✦</span>
        <h1>We couldn't find that order.</h1>
        <p>It may have expired from this demo session. Your bag is still here if you'd like to try again.</p>
        <Link to="/products" className="shop-button">Back to shopping</Link>
      </div>
    )
  }

  return (
    <div className="confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-mark" aria-hidden="true">✓</div>
        <div className="shop-eyebrow">A little happy dance</div>
        <h1>Thank you, {order.customer.name.split(' ')[0]}!</h1>
        <p className="confirmation-lead">Your demo order is all wrapped up. We hope your new finds bring a little joy.</p>
        <div className="order-number">Order <strong>{order.id}</strong></div>
        <div className="confirmation-details">
          <div><span>Confirmation sent to</span><strong>{order.customer.email}</strong></div>
          <div><span>Delivering to</span><strong>{order.customer.address}, {order.customer.city}</strong></div>
        </div>
        <div className="confirmation-items">
          {order.items.map(({ product, quantity }) => (
            <div key={product.id}>
              <span className="confirmation-product">
                <ProductImage product={product} alt="" className="confirmation-product-image" />
                {getProductName(product)} × {quantity}
              </span>
              <strong>{formatPrice(product.price * quantity)}</strong>
            </div>
          ))}
        </div>
        <div className="confirmation-total"><span>Demo order total</span><strong>{formatPrice(order.total)}</strong></div>
        <p className="confirmation-demo-note">This is a frontend-only demo. No payment was taken and nothing will be shipped.</p>
        <Link to="/products" className="shop-button">Keep exploring <span aria-hidden="true">→</span></Link>
      </div>
    </div>
  )
}

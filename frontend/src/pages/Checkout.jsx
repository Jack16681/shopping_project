import React, { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { CatalogMessage, ProductImage } from '../components/Storefront'
import { formatPrice, getProductColor, getProductName } from '../data/products'

const initialForm = { name: '', email: '', address: '', city: '', postalCode: '', country: '' }

export default function Checkout() {
  const {
    productsLoading, productsError, savedProductsLoading, savedProductsError,
    reloadProducts, retrySavedProducts, cartItems, cartSubtotal, placeOrder,
  } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponError, setCouponError] = useState('')

  if (productsLoading || savedProductsLoading || productsError || savedProductsError) {
    return (
      <div className="checkout-page">
        <CatalogMessage
          loading={productsLoading || savedProductsLoading}
          error={productsError || savedProductsError}
          onRetry={productsError ? reloadProducts : retrySavedProducts}
        />
      </div>
    )
  }
  if (!cartItems.length) return <Navigate to="/cart" replace />

  const shipping = cartSubtotal >= 75 ? 0 : 6
  const discount = couponApplied ? cartSubtotal * 0.1 : 0
  const total = cartSubtotal + shipping - discount
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'WELCOME10') {
      setCouponApplied(true)
      setCouponError('')
    } else {
      setCouponApplied(false)
      setCouponError('That code didn’t work. Try WELCOME10 for 10% off.')
    }
  }

  const submit = (event) => {
    event.preventDefault()
    const customer = Object.fromEntries(
      Object.entries(form).map(([field, value]) => [field, value.trim()]),
    )
    const nextErrors = {}
    Object.entries(customer).forEach(([field, value]) => {
      if (!value) nextErrors[field] = 'Please fill this in.'
    })
    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      nextErrors.email = 'Enter a valid email address.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const order = placeOrder({
      customer,
      subtotal: cartSubtotal,
      shipping,
      discount,
      total,
    })
    navigate(`/order-confirmation/${order.id}`, { replace: true })
  }

  const field = (name, label, type = 'text') => (
    <label className="checkout-field" key={name}>
      <span>{label}</span>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={update}
        autoComplete={{
          name: 'name',
          email: 'email',
          address: 'street-address',
          city: 'address-level2',
          postalCode: 'postal-code',
          country: 'country-name',
        }[name]}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {errors[name] && <small className="field-error" id={`${name}-error`}>{errors[name]}</small>}
    </label>
  )

  return (
    <div className="checkout-page">
      <div className="page-intro">
        <div className="shop-eyebrow">Just a few details</div>
        <div className="page-intro-row"><div><h1>Checkout</h1><p>You're one little step away from happy mail.</p></div></div>
      </div>
      <form className="checkout-layout" onSubmit={submit} noValidate>
        <div className="checkout-form">
          <section className="checkout-section">
            <h2><span>01</span> Where should we send it?</h2>
            <div className="checkout-fields">
              {field('name', 'Full name')}
              {field('email', 'Email address', 'email')}
              {field('address', 'Street address')}
              <div className="checkout-field-row">
                {field('city', 'City')}
                {field('postalCode', 'Postal code')}
              </div>
              {field('country', 'Country')}
            </div>
          </section>
          <section className="checkout-section payment-section">
            <h2><span>02</span> Payment</h2>
            <div className="demo-payment-note">
              <span aria-hidden="true">♡</span>
              <div><strong>Demo checkout</strong><p>This frontend preview does not collect payment details or place a real order.</p></div>
            </div>
          </section>
          <button type="submit" className="shop-button checkout-submit">Place demo order · {formatPrice(total)} <span aria-hidden="true">→</span></button>
          <Link to="/cart" className="back-to-shop">← Back to your bag</Link>
        </div>
        <aside className="order-summary checkout-summary">
          <h2>Your lovely picks</h2>
          <div className="checkout-order-items">
            {cartItems.map(({ product, quantity }) => (
              <div className="checkout-order-item" key={product.id}>
                <span className={`checkout-order-art art-${getProductColor(product)}`}>
                  <ProductImage product={product} alt="" className="checkout-product-image" />
                  <small>{quantity}</small>
                </span>
                <span>{getProductName(product)}</span>
                <strong>{formatPrice(product.price * quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="coupon-form">
            <label htmlFor="coupon">Have a little code?</label>
            <div><input id="coupon" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Enter code" /><button type="button" onClick={applyCoupon}>Apply</button></div>
            {couponApplied && <small className="coupon-success">WELCOME10 applied — 10% off.</small>}
            {couponError && <small className="field-error">{couponError}</small>}
          </div>
          <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(cartSubtotal)}</strong></div>
          <div className="summary-row"><span>Shipping</span><strong>{shipping ? formatPrice(shipping) : 'On us'}</strong></div>
          {discount > 0 && <div className="summary-row discount-row"><span>Welcome discount</span><strong>−{formatPrice(discount)}</strong></div>}
          <div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
          <p className="secure-note">♡ No payment information is collected in this demo.</p>
        </aside>
      </form>
    </div>
  )
}

import React from 'react'
import { Link } from 'react-router-dom'
import { formatCategoryName, getCategoryOptions } from '../data/products'
import { useStore } from '../context/StoreContext'
import { CatalogMessage, ProductGrid } from '../components/Storefront'

export default function Home() {
  const { initialProducts, productCategories, productsLoading, productsError, reloadProducts } = useStore()
  const categories = getCategoryOptions(productCategories)

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <div className="shop-eyebrow">Thoughtful finds, everyday favourites</div>
          <h1>Make room for<br /><em>the good things.</em></h1>
          <p>Little upgrades for home, style, and all the moments in between. Made to be loved, chosen to last.</p>
          <Link to="/products" className="shop-button">Find your new favourite <span aria-hidden="true">→</span></Link>
          <div className="hero-note"><span>✦</span> Curated with care, packed with love</div>
        </div>
        <div className="home-hero-art" aria-label="A colourful collection of everyday favourites">
          <span className="hero-sparkle sparkle-one">✳</span>
          <span className="hero-sparkle sparkle-two">✦</span>
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-product hero-product-main">👜</div>
          <div className="hero-product hero-product-small">☕</div>
          <div className="hero-product hero-product-tiny">🪴</div>
          <div className="hero-art-caption">Everyday, made a little lovelier.</div>
        </div>
      </section>

      <section className="home-perks" aria-label="ShopHub promises">
        <div><span>✦</span><strong>Thoughtful finds</strong><small>Handpicked for everyday</small></div>
        <div><span>♡</span><strong>Made to be loved</strong><small>Quality you can feel</small></div>
        <div><span>↗</span><strong>Easy, happy shopping</strong><small>From browse to doorstep</small></div>
      </section>

      <section className="shop-section">
        <div className="section-heading">
          <div><div className="shop-eyebrow">A little bit of everything</div><h2>Explore the shelves</h2></div>
          <Link to="/products" className="text-link">Shop everything <span aria-hidden="true">→</span></Link>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link key={category.name} to={`/categories/${encodeURIComponent(category.name)}`} className={`category-tile art-${category.color}`}>
              <span className="category-tile-icon" aria-hidden="true">{category.icon}</span>
              <span>{formatCategoryName(category.name)}</span>
              <span className="category-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="shop-section featured-section">
        <div className="section-heading">
          <div><div className="shop-eyebrow">The things you came for</div><h2>Little things, big joy</h2></div>
          <Link to="/products" className="text-link">See all products <span aria-hidden="true">→</span></Link>
        </div>
        <CatalogMessage loading={productsLoading} error={productsError} onRetry={reloadProducts} />
        {!productsLoading && !productsError && <ProductGrid items={initialProducts.slice(0, 4)} />}
      </section>

      <section className="home-callout">
        <span className="callout-decoration" aria-hidden="true">✦</span>
        <div className="shop-eyebrow">Good finds, good feelings</div>
        <h2>Your everyday deserves<br />a little something special.</h2>
        <Link to="/products" className="shop-button shop-button-light">Come on in <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  )
}

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { formatCategoryName, getCategoryOptions, getApiErrorMessage } from '../data/products'
import { useStore } from '../context/StoreContext'
import { CatalogMessage, PageIntro, ProductGrid } from '../components/Storefront'

const PAGE_SIZE = 60

export default function Products() {
  const {
    initialProducts,
    productCategories,
    brands,
    productsLoading,
    productsError,
    totalItems: initialTotalItems,
    reloadProducts,
    browseProducts,
  } = useStore()
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() || ''
  const brand = searchParams.get('brand') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const sort = searchParams.get('sort') || 'featured'
  const requestedPage = Number(searchParams.get('page') || '0')
  const page = Number.isSafeInteger(requestedPage) && requestedPage >= 0 && requestedPage <= 2147483647
    ? requestedPage
    : 0
  const [retryKey, setRetryKey] = useState(0)
  const [filterError, setFilterError] = useState('')
  const [pageState, setPageState] = useState({ key: '', loading: true, data: null, error: '' })
  const categories = getCategoryOptions(productCategories)
  const normalizedCategory = category?.toLowerCase() || ''
  const categoryName = categories.find((item) => item.name.toLowerCase() === normalizedCategory)?.name

  const isInitialBrowse = !category && !query && !brand && !minPrice && !maxPrice
    && sort === 'featured' && page === 0
  const requestParams = useMemo(() => ({
    page,
    size: PAGE_SIZE,
    sort,
    ...(category ? { category } : {}),
    ...(query ? { q: query } : {}),
    ...(brand ? { brand } : {}),
    ...(minPrice ? { minPrice } : {}),
    ...(maxPrice ? { maxPrice } : {}),
  }), [brand, category, maxPrice, minPrice, page, query, sort])
  const requestKey = JSON.stringify({ ...requestParams, retryKey })

  useEffect(() => {
    if (isInitialBrowse) return undefined

    let active = true
    browseProducts(requestParams)
      .then((data) => {
        if (active) setPageState({ key: requestKey, loading: false, data, error: '' })
      })
      .catch((error) => {
        if (active) setPageState({
          key: requestKey,
          loading: false,
          data: null,
          error: getApiErrorMessage(error),
        })
      })

    return () => { active = false }
  }, [browseProducts, isInitialBrowse, requestKey, requestParams])

  const currentPage = isInitialBrowse
    ? {
      loading: productsLoading,
      error: productsError,
      data: { items: initialProducts, totalItems: initialTotalItems, totalPages: Math.ceil(initialTotalItems / PAGE_SIZE) },
    }
    : pageState.key === requestKey
      ? pageState
      : { loading: true, data: null, error: '' }
  const pageData = currentPage.data
  const totalPages = pageData?.totalPages
  const pageDataReady = Boolean(pageData)

  const updateFilters = useCallback((updates, resetPage = true) => {
    const nextParams = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (value) nextParams.set(key, value)
      else nextParams.delete(key)
    })
    if (resetPage) nextParams.delete('page')
    setSearchParams(nextParams)
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (isInitialBrowse || currentPage.loading || currentPage.error || !pageDataReady) return
    if (totalPages === 0 && page > 0) {
      updateFilters({ page: '' }, false)
    } else if (totalPages > 0 && page >= totalPages) {
      updateFilters({ page: String(totalPages - 1) }, false)
    }
  }, [currentPage.error, currentPage.loading, isInitialBrowse, page, pageDataReady, totalPages, updateFilters])

  const applyPriceRange = (event) => {
    event.preventDefault()
    setFilterError('')
    const formData = new FormData(event.currentTarget)
    const nextMin = String(formData.get('minPrice') || '').trim()
    const nextMax = String(formData.get('maxPrice') || '').trim()
    const numericMin = nextMin ? Number(nextMin) : null
    const numericMax = nextMax ? Number(nextMax) : null

    if ((numericMin !== null && (!Number.isFinite(numericMin) || numericMin < 0))
      || (numericMax !== null && (!Number.isFinite(numericMax) || numericMax < 0))) {
      setFilterError('Enter valid non-negative prices.')
      return
    }
    if (numericMin !== null && numericMax !== null && numericMin > numericMax) {
      setFilterError('Minimum price cannot be higher than maximum price.')
      return
    }
    updateFilters({ minPrice: nextMin, maxPrice: nextMax })
  }

  const changePage = (nextPage) => updateFilters({ page: String(nextPage) }, false)
  const title = query
    ? `Results for “${query}”`
    : formatCategoryName(categoryName || category || 'The whole collection')

  return (
    <div className="listing-page">
      <PageIntro
        eyebrow={query ? 'Your search' : categoryName ? 'Find your kind of lovely' : 'A considered collection'}
        title={title}
        description={categoryName ? `Thoughtful ${formatCategoryName(categoryName).toLowerCase()} finds to make your everyday a little lovelier.` : !query ? 'Good things for home, style, and all the moments in between.' : ''}
        count={currentPage.loading || currentPage.error ? undefined : pageData?.totalItems || 0}
      />
      <div className="listing-controls">
        <div className="filter-chips">
          <Link className={`filter-chip${!category ? ' active' : ''}`} to="/products">All</Link>
          {categories.map((item) => (
            <Link key={item.name} className={`filter-chip${item.name.toLowerCase() === normalizedCategory ? ' active' : ''}`} to={`/categories/${encodeURIComponent(item.name)}`}>
              {formatCategoryName(item.name)}
            </Link>
          ))}
        </div>
        <label className="sort-control">Sort by
          <select value={sort} onChange={(event) => updateFilters({ sort: event.target.value })} aria-label="Sort products">
            <option value="featured">Featured</option>
            <option value="rating">Top rated</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
      </div>
      <div className="listing-extra-filters">
        <label className="sort-control">Brand
          <select value={brand} onChange={(event) => updateFilters({ brand: event.target.value })} aria-label="Filter by brand">
            <option value="">All brands</option>
            {brands.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <form className="price-filter" onSubmit={applyPriceRange}>
          <label>
            Min price
            <input key={`min-${minPrice}`} type="number" name="minPrice" min="0" step="0.01" defaultValue={minPrice} />
          </label>
          <label>
            Max price
            <input key={`max-${maxPrice}`} type="number" name="maxPrice" min="0" step="0.01" defaultValue={maxPrice} />
          </label>
          <button type="submit" className="price-filter-button">Apply</button>
        </form>
      </div>
      {filterError && <p className="filter-error" role="alert">{filterError}</p>}
      <CatalogMessage
        loading={currentPage.loading}
        error={currentPage.error}
        onRetry={isInitialBrowse ? reloadProducts : () => setRetryKey((key) => key + 1)}
      />
      {!currentPage.loading && !currentPage.error && (
        <>
          <ProductGrid
            items={pageData?.items || []}
            emptyTitle={query ? 'No matches this time' : 'No products in this collection yet'}
            emptyText="Try adjusting the filters or explore everything we have."
          />
          {pageData?.totalPages > 0 && (
            <nav className="pagination" aria-label="Product pages">
              <button type="button" onClick={() => changePage(page - 1)} disabled={page === 0}>← Previous</button>
              <div className="pagination-page-buttons">
                {Array.from({ length: pageData.totalPages }, (_, pageIndex) => (
                  <button
                    type="button"
                    key={pageIndex}
                    className={pageIndex === page ? 'active' : ''}
                    aria-label={`Go to page ${pageIndex + 1}`}
                    aria-current={pageIndex === page ? 'page' : undefined}
                    disabled={pageIndex === page}
                    onClick={() => changePage(pageIndex)}
                  >
                    {pageIndex + 1}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => changePage(page + 1)} disabled={page + 1 >= pageData.totalPages}>Next →</button>
              <span className="pagination-current-page">Page {page + 1} of {pageData.totalPages}</span>
              <small>{pageData.totalItems} products · {PAGE_SIZE} per page</small>
            </nav>
          )}
        </>
      )}
    </div>
  )
}

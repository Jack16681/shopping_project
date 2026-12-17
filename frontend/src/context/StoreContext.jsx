import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import api from '../api/axios'
import { useAuth } from './AuthContext'
import { getApiErrorMessage } from '../data/products'

const StoreContext = createContext(null)
const CART_STORAGE_KEY = 'shophub-cart-v2'
const WISHLIST_STORAGE_KEY = 'shophub-wishlist-v2'

const getBrowseMetadataKey = ({ size = 60, category = '', brand = '', minPrice = '', maxPrice = '', q = '' }) =>
  JSON.stringify([size, category, brand, minPrice, maxPrice, q.trim()])

const readStoredValue = (key, fallback, isValid) => {
  const value = window.localStorage.getItem(key)
  if (!value) return fallback
  let parsed
  try {
    parsed = JSON.parse(value)
  } catch (error) {
    window.localStorage.removeItem(key)
    console.warn(`Cleared unreadable saved storefront data (${key}).`, error)
    return fallback
  }
  if (isValid(parsed)) return parsed
  window.localStorage.removeItem(key)
  console.warn(`Cleared invalid saved storefront data (${key}).`)
  return fallback
}

const getSavedCollection = async (url, notFoundMessage) => {
  try {
    const { data } = await api.get(url)
    return data
  } catch (error) {
    if (error.response?.status === 400 && error.response.data === notFoundMessage) {
      return []
    }
    throw error
  }
}

export function StoreProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const userId = isAuthenticated ? user?.id : null
  const [products, setProducts] = useState([])
  const [initialProducts, setInitialProducts] = useState([])
  const [productCategories, setProductCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')
  const [totalItems, setTotalItems] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const [savedProductFailures, setSavedProductFailures] = useState({})
  const [savedProductsRetryKey, setSavedProductsRetryKey] = useState(0)
  const [savedStateRetryKey, setSavedStateRetryKey] = useState(0)
  const [savedStateLoading, setSavedStateLoading] = useState(false)
  const [savedStateError, setSavedStateError] = useState('')
  const [storeError, setStoreError] = useState('')
  const attemptedSavedProductIds = useRef(new Set())
  const browseMetadataCache = useRef(new Map())
  const facetsCache = useRef({ loaded: false, loading: true, categories: [], brands: [] })
  const [cart, setCart] = useState(() => readStoredValue(
    CART_STORAGE_KEY,
    {},
    (value) => value && typeof value === 'object' && !Array.isArray(value)
      && Object.entries(value).every(([id, quantity]) => id.length > 0 && Number.isSafeInteger(quantity) && quantity > 0),
  ))
  const [wishlist, setWishlist] = useState(() => readStoredValue(
    WISHLIST_STORAGE_KEY,
    [],
    (value) => Array.isArray(value)
      && new Set(value).size === value.length
      && value.every((id) => typeof id === 'string' && id.length > 0),
  ))
  const [lastOrder, setLastOrder] = useState(null)
  const cachedProductIds = useMemo(() => new Set(products.map((product) => product.id)), [products])
  const savedProductIds = useMemo(
    () => [...new Set([...Object.keys(cart), ...wishlist])],
    [cart, wishlist],
  )
  const missingSavedProductIds = useMemo(
    () => savedProductIds.filter((id) => !cachedProductIds.has(id)),
    [cachedProductIds, savedProductIds],
  )
  const savedProductFailureIds = missingSavedProductIds.filter((id) => savedProductFailures[id])
  const savedProductsError = [
    savedStateError,
    savedProductFailureIds.length
      ? `Unable to load ${savedProductFailureIds.length} saved product${savedProductFailureIds.length === 1 ? '' : 's'}: ${savedProductFailures[savedProductFailureIds[0]]}`
      : '',
  ].filter(Boolean).join(' ')
  const savedProductsLoading = savedStateLoading || (!productsLoading && !productsError
    && missingSavedProductIds.some((id) => !savedProductFailures[id]))

  const cacheProduct = useCallback((product) => {
    setProducts((current) => {
      const existing = current.findIndex((item) => item.id === product.id)
      if (existing < 0) return [...current, product]
      return current.map((item, index) => index === existing ? product : item)
    })
  }, [])

  const cacheProducts = useCallback((items) => {
    setProducts((current) => {
      const byId = new Map(current.map((product) => [product.id, product]))
      items.forEach((product) => byId.set(product.id, product))
      return [...byId.values()]
    })
  }, [])

  const fetchProductPage = useCallback(async (params) => {
    const { data } = await api.get('/v1/products/browse', { params })
    const hasTotals = Number.isSafeInteger(data?.totalItems) && data.totalItems >= 0
      && Number.isSafeInteger(data?.totalPages) && data.totalPages >= 0
      && data.totalPages === Math.ceil(data.totalItems / data.size)
    const hasNoTotals = data?.totalItems == null && data?.totalPages == null
    const hasValidMetadata = data
      && Number.isSafeInteger(data.page) && data.page >= 0
      && Number.isSafeInteger(data.size) && data.size >= 1 && data.size <= 60
      && (params.includeTotal ? hasTotals : hasTotals || hasNoTotals)
    if (!hasValidMetadata || !Array.isArray(data.items) || data.items.length > data.size
      || !Array.isArray(data.categories) || !Array.isArray(data.brands)) {
      throw new Error('The products browse endpoint returned an unexpected response.')
    }
    return data
  }, [])

  const browseProducts = useCallback(async (params) => {
    const metadataKey = getBrowseMetadataKey(params)
    const cachedMetadata = browseMetadataCache.current.get(metadataKey)
    const currentFacets = facetsCache.current
    const includeFacets = !currentFacets.loaded && !currentFacets.loading
    const data = await fetchProductPage({
      ...params,
      includeTotal: !cachedMetadata,
      includeFacets,
    })
    cacheProducts(data.items)

    if (data.totalItems != null && data.totalPages != null) {
      browseMetadataCache.current.set(metadataKey, {
        totalItems: data.totalItems,
        totalPages: data.totalPages,
      })
    }
    if (includeFacets) {
      facetsCache.current = {
        loaded: true,
        loading: false,
        categories: data.categories,
        brands: data.brands,
      }
      setProductCategories(data.categories)
      setBrands(data.brands)
    }

    const metadata = browseMetadataCache.current.get(metadataKey)
    if (!metadata) throw new Error('Product pagination metadata is missing for this filter set.')
    return {
      ...data,
      ...metadata,
      categories: facetsCache.current.categories,
      brands: facetsCache.current.brands,
    }
  }, [cacheProducts, fetchProductPage])

  useEffect(() => {
    let active = true
    const params = { page: 0, size: 60, sort: 'featured', includeTotal: true, includeFacets: true }
    facetsCache.current = { ...facetsCache.current, loading: true }

    fetchProductPage(params)
      .then((data) => {
        if (active) {
          browseMetadataCache.current.set(getBrowseMetadataKey(params), {
            totalItems: data.totalItems,
            totalPages: data.totalPages,
          })
          facetsCache.current = {
            loaded: true,
            loading: false,
            categories: data.categories,
            brands: data.brands,
          }
          cacheProducts(data.items)
          setProductCategories(data.categories)
          setBrands(data.brands)
          setInitialProducts(data.items)
          setTotalItems(data.totalItems)
        }
      })
      .catch((error) => {
        if (active) {
          facetsCache.current = { ...facetsCache.current, loading: false }
          setProductsError(getApiErrorMessage(error))
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false)
      })

    return () => { active = false }
  }, [cacheProducts, fetchProductPage, refreshKey])

  useEffect(() => {
    let active = true

    if (!userId) {
      setCart(readStoredValue(
        CART_STORAGE_KEY,
        {},
        (value) => value && typeof value === 'object' && !Array.isArray(value)
          && Object.entries(value).every(([id, quantity]) => id.length > 0
            && Number.isSafeInteger(quantity) && quantity > 0),
      ))
      setWishlist(readStoredValue(
        WISHLIST_STORAGE_KEY,
        [],
        (value) => Array.isArray(value)
          && new Set(value).size === value.length
          && value.every((id) => typeof id === 'string' && id.length > 0),
      ))
      setSavedStateLoading(false)
      setSavedStateError('')
      return () => { active = false }
    }

    setCart({})
    setWishlist([])
    setSavedStateLoading(true)
    setSavedStateError('')

    const encodedUserId = encodeURIComponent(userId)
    Promise.all([
      getSavedCollection(`/v1/cart/get/${encodedUserId}`, 'Cart not found'),
      getSavedCollection(`/v1/wishlist/get/${encodedUserId}`, 'Wishlist not found'),
    ]).then(([cartData, wishlistData]) => {
      if (!Array.isArray(cartData) || !cartData.every((item) =>
        item && typeof item.productId === 'string' && item.productId
        && Number.isSafeInteger(item.quantity) && item.quantity > 0)) {
        throw new Error('The cart endpoint returned an unexpected response.')
      }
      if (!Array.isArray(wishlistData) || !wishlistData.every((id) =>
        typeof id === 'string' && id.length > 0)) {
        throw new Error('The wishlist endpoint returned an unexpected response.')
      }

      if (active) {
        setCart(Object.fromEntries(cartData.map(({ productId, quantity }) => [productId, quantity])))
        setWishlist([...new Set(wishlistData)])
      }
    }).catch((error) => {
      if (active) setSavedStateError(getApiErrorMessage(error))
    }).finally(() => {
      if (active) setSavedStateLoading(false)
    })

    return () => { active = false }
  }, [savedStateRetryKey, userId])

  useEffect(() => {
    if (productsLoading || productsError) return
    const requestedIds = missingSavedProductIds
      .filter((id) => !attemptedSavedProductIds.current.has(id))

    if (!requestedIds.length) return

    requestedIds.forEach((id) => attemptedSavedProductIds.current.add(id))

    Promise.all(requestedIds.map(async (id) => {
      try {
        const { data } = await api.get(`/v1/products/${encodeURIComponent(id)}`)
        if (!data || data.id !== id) throw new Error('The saved product endpoint returned an unexpected response.')
        return { product: data }
      } catch (error) {
        return { id, error }
      }
    })).then((results) => {
      cacheProducts(results.filter((result) => result.product).map((result) => result.product))
      const failures = results.filter((result) => result.error)
      if (failures.length) {
        setSavedProductFailures((current) => ({
          ...current,
          ...Object.fromEntries(failures.map(({ id, error }) => [id, getApiErrorMessage(error)])),
        }))
      }
    })
  }, [cacheProducts, missingSavedProductIds, productsError, productsLoading, savedProductsRetryKey])

  const reloadProducts = useCallback(() => {
    browseMetadataCache.current.clear()
    facetsCache.current = { loaded: false, loading: true, categories: [], brands: [] }
    setProductsLoading(true)
    setProductsError('')
    setRefreshKey((key) => key + 1)
  }, [])

  const retrySavedProducts = useCallback(() => {
    missingSavedProductIds
      .forEach((id) => attemptedSavedProductIds.current.delete(id))
    setSavedProductFailures((current) => {
      const next = { ...current }
      missingSavedProductIds.forEach((id) => delete next[id])
      return next
    })
    setSavedProductsRetryKey((key) => key + 1)
    setSavedStateError('')
    if (userId) setSavedStateRetryKey((key) => key + 1)
  }, [missingSavedProductIds, userId])

  const saveCart = (nextCart) => {
    setCart(nextCart)
    if (!userId) window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart))
  }

  const saveWishlist = (nextWishlist) => {
    setWishlist(nextWishlist)
    if (!userId) window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(nextWishlist))
  }

  const addToCart = async (productId, quantity = 1) => {
    if (typeof productId !== 'string' || !productId) throw new Error('A product ID is required')
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error('Cart quantity must be a positive whole number')
    }
    if (!userId) {
      saveCart({ ...cart, [productId]: (cart[productId] || 0) + quantity })
      return true
    }
    if (savedStateLoading) {
      setStoreError('Your account cart is still loading. Please try again shortly.')
      return false
    }
    setStoreError('')
    try {
      await api.post('/v1/cart/add', {
        userId,
        items: { productId, quantity },
      })
      setCart((current) => ({ ...current, [productId]: (current[productId] || 0) + quantity }))
      return true
    } catch (error) {
      setStoreError(getApiErrorMessage(error))
      return false
    }
  }

  const updateCartQuantity = async (productId, quantity) => {
    if (typeof productId !== 'string' || !productId) throw new Error('A product ID is required')
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      throw new Error('Cart quantity must be a non-negative whole number')
    }
    if (userId && savedStateLoading) {
      setStoreError('Your account cart is still loading. Please try again shortly.')
      return false
    }
    const nextCart = { ...cart }
    if (quantity === 0) delete nextCart[productId]
    else nextCart[productId] = quantity
    if (!userId) {
      saveCart(nextCart)
      return true
    }
    setStoreError('')
    try {
      await api.put(`/v1/cart/update/${encodeURIComponent(userId)}`, [{ productId, quantity }])
      setCart(nextCart)
      return true
    } catch (error) {
      setStoreError(getApiErrorMessage(error))
      return false
    }
  }

  const removeFromCart = (productId) => updateCartQuantity(productId, 0)

  const toggleWishlist = async (productId) => {
    if (typeof productId !== 'string' || !productId) throw new Error('A product ID is required')
    if (userId && savedStateLoading) {
      setStoreError('Your account wishlist is still loading. Please try again shortly.')
      return
    }
    const removing = wishlist.includes(productId)
    if (!userId) {
      const nextWishlist = removing
        ? wishlist.filter((id) => id !== productId)
        : [...wishlist, productId]
      saveWishlist(nextWishlist)
      return
    }
    setStoreError('')
    try {
      if (removing) {
        await api.delete(`/v1/wishlist/delete/${encodeURIComponent(userId)}`, {
          data: [productId],
        })
        setWishlist((current) => current.filter((id) => id !== productId))
      } else {
        await api.post('/v1/wishlist/add', { userId, productId })
        setWishlist((current) => current.includes(productId) ? current : [...current, productId])
      }
    } catch (error) {
      setStoreError(getApiErrorMessage(error))
    }
  }

  const clearCart = async () => {
    if (!userId) {
      saveCart({})
      return
    }
    if (savedStateLoading) {
      setStoreError('Your account cart is still loading. Please try again shortly.')
      return
    }
    setStoreError('')
    try {
      await api.delete(`/v1/cart/delete/${encodeURIComponent(userId)}`)
      setCart({})
    } catch (error) {
      setStoreError(getApiErrorMessage(error))
    }
  }

  const placeOrder = (orderDetails) => {
    const order = {
      ...orderDetails,
      id: `SH-${Date.now().toString().slice(-8)}`,
      items: Object.entries(cart).map(([id, quantity]) => ({
        product: products.find((item) => item.id === id),
        quantity,
      })),
      placedAt: new Date().toISOString(),
    }
    setLastOrder(order)
    void clearCart()
    return order
  }

  const cartItems = useMemo(
    () => Object.entries(cart)
      .map(([id, quantity]) => ({
        product: products.find((item) => item.id === id),
        quantity,
      }))
      .filter((item) => item.product),
    [cart, products],
  )

  const wishlistItems = useMemo(
    () => wishlist.map((id) => products.find((item) => item.id === id)).filter(Boolean),
    [wishlist, products],
  )

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )

  const value = {
    products,
    initialProducts,
    productCategories,
    brands,
    productsLoading,
    productsError,
    savedProductsLoading,
    savedProductsError,
    savedStateLoading,
    storeError,
    clearStoreError: () => setStoreError(''),
    totalItems,
    reloadProducts,
    retrySavedProducts,
    browseProducts,
    cacheProduct,
    cacheProducts,
    cartItems,
    cartCount,
    cartSubtotal,
    wishlistItems,
    lastOrder,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    isWishlisted: (productId) => wishlist.includes(productId),
    clearCart,
    placeOrder,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}

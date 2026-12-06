const categoryStyles = {
  accessories: { color: 'sage', icon: '👜' },
  beauty: { color: 'rose', icon: '✦' },
  fragrances: { color: 'lavender', icon: '✿' },
  furniture: { color: 'sand', icon: '🪑' },
  groceries: { color: 'mint', icon: '✳' },
  'home & living': { color: 'clay', icon: '🏡' },
  'home-decoration': { color: 'clay', icon: '🏡' },
  'kitchen-accessories': { color: 'butter', icon: '☕' },
  laptops: { color: 'sky', icon: '⌨' },
  'mens-shirts': { color: 'sky', icon: '✦' },
  'mens-shoes': { color: 'sand', icon: '👟' },
  'mobile-accessories': { color: 'lavender', icon: '✦' },
  motorcycle: { color: 'sage', icon: '✦' },
  skincare: { color: 'rose', icon: '✿' },
  smartphones: { color: 'sky', icon: '✦' },
  'sports-accessories': { color: 'mint', icon: '✦' },
  sunglasses: { color: 'butter', icon: '🕶️' },
  tablets: { color: 'lavender', icon: '✦' },
  tops: { color: 'rose', icon: '✦' },
  vehicle: { color: 'sage', icon: '✦' },
  'womens-bags': { color: 'sand', icon: '👜' },
  'womens-dresses': { color: 'rose', icon: '✦' },
  'womens-jewellery': { color: 'butter', icon: '✧' },
  'womens-shoes': { color: 'lavender', icon: '👟' },
}

const colors = ['sand', 'clay', 'sage', 'sky', 'rose', 'butter', 'mint', 'lavender']

export const getProductName = (product) => product?.title || product?.name || 'Product'

export const getProductImageUrl = (product) =>
  product?.thumbnail || product?.images?.[0] || ''

export const getProductReviewCount = (product) => product?.reviews?.length || 0

export const formatPrice = (price) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)

export const getCategoryStyle = (category = '') => {
  const key = category.toLowerCase()
  if (categoryStyles[key]) return categoryStyles[key]
  const hash = [...key].reduce((total, character) => total + character.charCodeAt(0), 0)
  return { color: colors[hash % colors.length], icon: '✦' }
}

export const getProductColor = (product) => getCategoryStyle(product?.category).color

export const getProductCategories = (products) =>
  getCategoryOptions([...new Set(products.map((product) => product.category).filter(Boolean))])

export const getCategoryOptions = (categories) =>
  [...new Set(categories.filter(Boolean))]
    .sort((first, second) => first.localeCompare(second))
    .map((name) => ({ name, ...getCategoryStyle(name) }))

export const formatCategoryName = (category = '') =>
  category.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

export const getApiErrorMessage = (error) =>
  error.response?.data?.message
  || error.response?.data?.detail
  || (typeof error.response?.data === 'string' ? error.response.data : null)
  || error.message
  || 'Unable to load products from the server.'

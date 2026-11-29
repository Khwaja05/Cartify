import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../api/product.api'

const INITIAL_FORM_STATE = {
  name: '',
  description: '',
  price: '',
  category: '',
  artist: '',
  sizes: '',
  colors: '',
  imageUrl: '',
  stock: '',
}

const DEFAULT_CATEGORIES = ['T-Shirts', 'Hoodies', 'Hats']

export default function ManageProducts() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [knownCategories, setKnownCategories] = useState(DEFAULT_CATEGORIES)

  // Create / Edit form state
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Delete confirmation modal state
  const [productToDelete, setProductToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Pagination state
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)

  const fetchProductList = useCallback(
    (pageToFetch = 1, search = searchQuery, category = selectedCategory) => {
      const params = {
        page: pageToFetch,
        limit: 12,
      }
      if (search.trim()) {
        params.search = search.trim()
      }
      if (category !== 'all') {
        params.category = category
      }

      return getProducts(params)
        .then((data) => {
          const items = data.products || []
          const fetchedTotalPages = data.totalPages || 0

          if (fetchedTotalPages > 0 && pageToFetch > fetchedTotalPages) {
            return getProducts({ ...params, page: fetchedTotalPages }).then((validData) => {
              const validItems = validData.products || []
              setProducts(validItems)
              setTotalPages(validData.totalPages || 1)
              setPage(validData.currentPage || fetchedTotalPages)
              setTotalProducts(validData.totalProducts || 0)
              setErrorMessage('')
            })
          }

          setProducts(items)
          setTotalPages(fetchedTotalPages || 1)
          setPage(fetchedTotalPages === 0 ? 1 : (data.currentPage || 1))
          setTotalProducts(data.totalProducts || 0)
          setErrorMessage('')

          if (items.length > 0) {
            setKnownCategories((prev) => {
              const catSet = new Set(prev)
              items.forEach((item) => {
                if (item.category && item.category.trim()) {
                  catSet.add(item.category.trim())
                }
              })
              return Array.from(catSet)
            })
          }
        })
        .catch((err) => {
          setErrorMessage(
            err.response?.data?.message || 'Failed to load products. Please try again.'
          )
        })
        .finally(() => {
          setIsLoading(false)
        })
    },
    [searchQuery, selectedCategory]
  )

  useEffect(() => {
    fetchProductList(1, searchQuery, selectedCategory)
  }, [fetchProductList, searchQuery, selectedCategory])

  function handleSearchSubmit(e) {
    e.preventDefault()
    setIsLoading(true)
    fetchProductList(1, searchQuery, selectedCategory)
  }

  function handleCategorySelect(category) {
    setIsLoading(true)
    setSelectedCategory(category)
  }

  function handlePageChange(newPage) {
    setIsLoading(true)
    fetchProductList(newPage, searchQuery, selectedCategory)
  }

  function handleStartCreate() {
    setEditingProductId(null)
    setFormData(INITIAL_FORM_STATE)
    setFormError('')
    setIsFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleStartEdit(product) {
    setEditingProductId(product._id)
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price !== undefined ? String(product.price) : '',
      category: product.category || '',
      artist: product.artist || '',
      sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : '',
      colors: Array.isArray(product.colors) ? product.colors.join(', ') : '',
      imageUrl: product.imageUrl || '',
      stock: product.stock !== undefined ? String(product.stock) : '',
    })
    setFormError('')
    setIsFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleCancelForm() {
    setIsFormOpen(false)
    setEditingProductId(null)
    setFormData(INITIAL_FORM_STATE)
    setFormError('')
  }

  function handleFormChange(e) {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    setFormError('')
  }

  async function handleFormSubmit(e) {
    e.preventDefault()
    setFormError('')
    setSuccessMessage('')

    const trimmedName = formData.name.trim()
    const trimmedDescription = formData.description.trim()
    const trimmedCategory = formData.category.trim()
    const trimmedArtist = formData.artist.trim()
    const trimmedImageUrl = formData.imageUrl.trim()

    if (!trimmedName) {
      setFormError('Product name is required.')
      return
    }
    if (!trimmedDescription) {
      setFormError('Description is required.')
      return
    }
    if (!trimmedCategory) {
      setFormError('Category is required.')
      return
    }
    if (!trimmedArtist) {
      setFormError('Artist name is required.')
      return
    }
    if (!trimmedImageUrl) {
      setFormError('Image path or URL is required.')
      return
    }

    const priceNum = Number(formData.price)
    if (formData.price === '' || Number.isNaN(priceNum) || priceNum < 0) {
      setFormError('Price must be a valid number greater than or equal to 0.')
      return
    }

    const stockNum = Number(formData.stock)
    if (
      formData.stock === '' ||
      Number.isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      setFormError('Stock must be a valid whole number (integer) of 0 or more.')
      return
    }

    const parsedSizes = formData.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (parsedSizes.length === 0) {
      setFormError('At least one size is required (e.g. S, M, L).')
      return
    }

    const parsedColors = formData.colors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
    if (parsedColors.length === 0) {
      setFormError('At least one color is required (e.g. Black, White).')
      return
    }

    const payload = {
      name: trimmedName,
      description: trimmedDescription,
      price: priceNum,
      category: trimmedCategory,
      artist: trimmedArtist,
      sizes: parsedSizes,
      colors: parsedColors,
      imageUrl: trimmedImageUrl,
      stock: stockNum,
    }

    try {
      setIsSubmitting(true)
      if (editingProductId) {
        await updateProduct(editingProductId, payload)
        setSuccessMessage(`Product "${trimmedName}" updated successfully.`)
      } else {
        await createProduct(payload)
        setSuccessMessage(`Product "${trimmedName}" created successfully.`)
      }
      setIsFormOpen(false)
      setEditingProductId(null)
      setFormData(INITIAL_FORM_STATE)
      setIsLoading(true)
      fetchProductList(editingProductId ? page : 1, searchQuery, selectedCategory)
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Failed to save product. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleConfirmDelete() {
    if (!productToDelete) return

    try {
      setIsDeleting(true)
      await deleteProduct(productToDelete._id)
      setSuccessMessage(`Product "${productToDelete.name}" deleted successfully.`)
      setProductToDelete(null)
      setIsLoading(true)
      fetchProductList(page, searchQuery, selectedCategory)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to delete product. Please try again.'
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const inStockCount = products.filter((p) => p.stock > 0).length
  const outOfStockCount = products.filter((p) => p.stock <= 0).length

  return (
    <div className="flex-1 bg-ivory">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        {/* Page Heading */}
        <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted"
            >
              <Link to="/" className="transition-colors hover:text-ink">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link to="/admin" className="transition-colors hover:text-ink">
                Admin
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-cobalt">Products</span>
            </nav>
            <h1 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              Manage Products
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Create new catalogue items, update pricing and stock, or remove discontinued pieces.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex min-h-[44px] items-center justify-center self-start bg-cobalt px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-cobalt-dark sm:self-auto"
          >
            + Add Product
          </button>
        </header>

        {/* Global Feedback Banners */}
        {successMessage && (
          <div
            role="status"
            className="mt-6 flex items-center justify-between gap-4 border border-success/40 bg-ivory-soft px-4 py-3 text-sm text-success"
          >
            <span className="font-medium">{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              className="min-h-[36px] px-2 text-xs font-semibold uppercase tracking-[0.14em] text-success hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-6 flex items-center justify-between gap-4 border border-danger/40 bg-ivory-soft px-4 py-3 text-sm text-danger"
          >
            <span className="font-medium">{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="min-h-[36px] px-2 text-xs font-semibold uppercase tracking-[0.14em] text-danger hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Create / Edit Product Form */}
        {isFormOpen && (
          <section
            aria-label={editingProductId ? 'Edit product form' : 'Create product form'}
            className="mt-8 border border-line bg-ivory-soft"
          >
            <div className="flex items-center justify-between border-b border-line bg-ink px-5 py-4 text-ivory sm:px-6">
              <div>
                <h2 className="font-display text-lg uppercase tracking-tight">
                  {editingProductId ? 'Edit Product' : 'Add Product'}
                </h2>
                <p className="mt-0.5 text-xs text-ivory/70">
                  {editingProductId
                    ? 'Update product details, image path, variants, or stock.'
                    : 'Enter product details below to add a new item to the store.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelForm}
                className="min-h-[36px] border border-ivory/30 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:border-ivory"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-5 p-5 sm:p-6">
              {formError && (
                <div
                  role="alert"
                  className="border border-danger/40 bg-ivory px-4 py-3 text-xs font-semibold text-danger"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="prod-name"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Product Name <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="e.g. Acid Wash Oversized Hoodie"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-artist"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Artist / Creator <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-artist"
                    name="artist"
                    type="text"
                    required
                    value={formData.artist}
                    onChange={handleFormChange}
                    placeholder="e.g. Maya Lin"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-category"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Category <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-category"
                    name="category"
                    type="text"
                    required
                    value={formData.category}
                    onChange={handleFormChange}
                    placeholder="e.g. T-Shirts, Hoodies, Hats"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-price"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Price ($ USD) <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.price}
                    onChange={handleFormChange}
                    placeholder="e.g. 75.00"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-stock"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Shared Stock Inventory <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-stock"
                    name="stock"
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={handleFormChange}
                    placeholder="e.g. 25"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                  <span className="mt-1 block text-[11px] text-muted">
                    Total units available across all sizes and colours.
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="prod-image"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Image Path or URL <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-image"
                    name="imageUrl"
                    type="text"
                    required
                    value={formData.imageUrl}
                    onChange={handleFormChange}
                    placeholder="/assets/products/hoodies/graphic-hoodie.jpg"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-sizes"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Sizes (comma-separated) <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-sizes"
                    name="sizes"
                    type="text"
                    required
                    value={formData.sizes}
                    onChange={handleFormChange}
                    placeholder="S, M, L, XL"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-colors"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                  >
                    Colours (comma-separated) <span className="text-cobalt">*</span>
                  </label>
                  <input
                    id="prod-colors"
                    name="colors"
                    type="text"
                    required
                    value={formData.colors}
                    onChange={handleFormChange}
                    placeholder="Black, Charcoal, Sand"
                    className="h-11 w-full border border-line bg-ivory px-3.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink"
                >
                  Product Description <span className="text-cobalt">*</span>
                </label>
                <textarea
                  id="prod-desc"
                  name="description"
                  rows={3}
                  required
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Materials, fit, and design notes..."
                  className="w-full border border-line bg-ivory px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                />
              </div>

              {formData.imageUrl && (
                <div className="flex items-center gap-4 border border-line bg-ivory p-3">
                  <div className="h-16 w-14 flex-shrink-0 overflow-hidden border border-line bg-warmgrey">
                    <img
                      src={formData.imageUrl}
                      alt="Product preview"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
                      Image Preview
                    </span>
                    <span className="mt-0.5 block max-w-md truncate text-xs text-muted">
                      {formData.imageUrl}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-col justify-end gap-3 border-t border-line pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCancelForm}
                  disabled={isSubmitting}
                  className="min-h-[44px] border border-line bg-ivory px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] bg-cobalt px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-cobalt-dark disabled:opacity-50"
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingProductId
                      ? 'Update Product'
                      : 'Create Product'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Two-Column Composition: Catalogue List (~70%) + Filter & Summary (~30%) */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:items-start">
          {/* Main Column: Product Management List */}
          <section aria-label="Product catalogue" className="order-2 lg:order-1">
            <div className="flex items-baseline justify-between border-b border-line pb-3">
              <h2 className="font-display text-xl uppercase tracking-tight text-ink">
                Catalogue Items
              </h2>
              {!isLoading && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {totalProducts} {totalProducts === 1 ? 'product' : 'products'}
                </span>
              )}
            </div>

            {isLoading && (
              <div className="mt-5 border border-line bg-ivory-soft p-8 text-center text-sm text-muted">
                Loading products...
              </div>
            )}

            {!isLoading && products.length === 0 && (
              <div className="mt-5 border border-line bg-ivory-soft p-10 text-center">
                <h3 className="font-display text-lg uppercase tracking-tight text-ink">
                  No products found
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {searchQuery || selectedCategory !== 'all'
                    ? 'No products match your current search or category filter.'
                    : 'There are currently no products in the store catalogue.'}
                </p>
                {searchQuery || selectedCategory !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true)
                      setSearchQuery('')
                      setSelectedCategory('all')
                    }}
                    className="mt-5 min-h-[44px] border border-line bg-ivory px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartCreate}
                    className="mt-5 min-h-[44px] bg-cobalt px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-cobalt-dark"
                  >
                    + Add Product
                  </button>
                )}
              </div>
            )}

            {!isLoading && products.length > 0 && (
              <>
                <div className="mt-5 divide-y divide-line border border-line bg-ivory-soft">
                  {products.map((product) => {
                    const isOutOfStock = product.stock <= 0

                    return (
                      <article
                        key={product._id}
                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                      >
                        <div className="flex min-w-0 items-start gap-4">
                          <div className="h-20 w-16 flex-shrink-0 overflow-hidden border border-line bg-warmgrey">
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="border border-line bg-ivory px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
                                {product.category}
                              </span>
                              <span
                                className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                                  isOutOfStock
                                    ? 'border-danger/40 text-danger'
                                    : 'border-success/40 text-success'
                                }`}
                              >
                                {isOutOfStock ? 'Out of Stock' : 'Available'}
                              </span>
                            </div>

                            <Link
                              to={`/products/${product._id}`}
                              className="mt-1.5 block truncate font-display text-base uppercase tracking-tight text-ink transition-colors hover:text-cobalt"
                            >
                              {product.name}
                            </Link>

                            <p className="mt-0.5 text-xs text-muted">
                              by {product.artist || 'Independent'}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                              <span className="font-semibold text-ink">
                                ${Number(product.price).toFixed(2)}
                              </span>
                              <span className="text-muted">
                                Stock: <strong className="text-ink">{product.stock}</strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(product)}
                            className="min-h-[40px] flex-1 border border-line bg-ivory px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink sm:flex-initial"
                            aria-label={`Edit ${product.name}`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setProductToDelete(product)}
                            className="min-h-[40px] flex-1 border border-danger/40 bg-ivory px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-danger transition-colors hover:bg-danger/5 sm:flex-initial"
                            aria-label={`Delete ${product.name}`}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-between border border-line bg-ivory-soft px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page <= 1}
                      className="min-h-[40px] border border-line bg-ivory px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                      Page <strong className="text-ink">{page}</strong> of{' '}
                      <strong className="text-ink">{totalPages}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page >= totalPages}
                      className="min-h-[40px] border border-line bg-ivory px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Secondary Column: Overview, Search & Category Filter */}
          <aside aria-label="Catalogue controls" className="order-1 space-y-6 lg:order-2">
            <div className="border border-line bg-ivory-soft p-5">
              <h2 className="border-b border-line pb-3 font-display text-lg uppercase tracking-tight text-ink">
                Inventory Summary
              </h2>
              <dl className="divide-y divide-line">
                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Matching Products
                  </dt>
                  <dd className="font-display text-xl text-ink">{totalProducts}</dd>
                </div>
                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Available (Page)
                  </dt>
                  <dd className="font-display text-xl text-success">{inStockCount}</dd>
                </div>
                <div className="flex items-baseline justify-between pt-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Out of Stock (Page)
                  </dt>
                  <dd className="font-display text-xl text-danger">{outOfStockCount}</dd>
                </div>
              </dl>
            </div>

            <div className="border border-line bg-ivory-soft p-5">
              <form onSubmit={handleSearchSubmit}>
                <label
                  htmlFor="admin-product-search"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                >
                  Search Products
                </label>
                <div className="relative mt-2">
                  <input
                    id="admin-product-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by product name..."
                    className="h-11 w-full border border-line bg-ivory px-3.5 pr-16 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('')
                        setIsLoading(true)
                        fetchProductList(1, '', selectedCategory)
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </form>

              <div className="mt-5 border-t border-line pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Category Filter
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('all')}
                    className={`flex min-h-[40px] items-center justify-between border px-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                      selectedCategory === 'all'
                        ? 'border-ink bg-ink text-ivory'
                        : 'border-line bg-ivory text-ink hover:border-ink'
                    }`}
                  >
                    <span>All Categories</span>
                  </button>

                  {knownCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategorySelect(category)}
                      className={`flex min-h-[40px] items-center justify-between border px-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                        selectedCategory === category
                          ? 'border-ink bg-ink text-ivory'
                          : 'border-line bg-ivory text-ink hover:border-ink'
                      }`}
                    >
                      <span>{category}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Delete Confirmation Modal */}
        {productToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
              className="w-full max-w-md space-y-4 border border-line bg-ivory p-6"
            >
              <div>
                <h3
                  id="delete-dialog-title"
                  className="font-display text-lg uppercase tracking-tight text-ink"
                >
                  Delete Product
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Are you sure you want to delete{' '}
                  <strong className="text-ink">&ldquo;{productToDelete.name}&rdquo;</strong>? This
                  product will also be removed from active customer carts.
                </p>
              </div>

              <div className="flex flex-col justify-end gap-3 border-t border-line pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setProductToDelete(null)}
                  disabled={isDeleting}
                  className="min-h-[44px] border border-line bg-ivory-soft px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="min-h-[44px] bg-danger px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-danger/90 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

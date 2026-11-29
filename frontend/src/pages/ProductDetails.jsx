import { useState, useEffect, useCallback, useContext } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import { getProductById } from '../api/product.api'
import { AuthContext } from '../context/AuthContext'
import { CartContext } from '../context/CartContext'

export default function ProductDetails() {
  const { id } = useParams()
  const location = useLocation()
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const cartCtx = useContext(CartContext)

  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isNotFound, setIsNotFound] = useState(false)

  // Selection states
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)

  // Feedback states
  const [isAdding, setIsAdding] = useState(false)
  const [addSuccessMessage, setAddSuccessMessage] = useState('')
  const [addErrorMessage, setAddErrorMessage] = useState('')
  const [validationError, setValidationError] = useState('')

  const fetchProduct = useCallback(() => {
    getProductById(id)
      .then((data) => {
        const item = data.product || data
        setProduct(item)
        setErrorMessage('')
        setIsNotFound(false)

        // Pre-select first size/color if available
        if (item.sizes && item.sizes.length > 0) {
          setSelectedSize(item.sizes[0])
        }
        if (item.colors && item.colors.length > 0) {
          setSelectedColor(item.colors[0])
        }
      })
      .catch((err) => {
        const status = err.response?.status
        if (status === 404 || status === 400) {
          setIsNotFound(true)
        } else {
          setErrorMessage(err.response?.data?.message || 'Failed to load product details.')
        }
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [id])

  useEffect(() => {
    fetchProduct()
  }, [fetchProduct])

  function handleRetryLoad() {
    setIsLoading(true)
    setErrorMessage('')
    setIsNotFound(false)
    fetchProduct()
  }

  function handleQuantityChange(delta) {
    if (!product) return
    setQuantity((prev) => {
      const next = prev + delta
      if (next < 1) return 1
      if (product.stock > 0 && next > product.stock) return product.stock
      return next
    })
    setValidationError('')
    setAddSuccessMessage('')
  }

  function handleSizeSelect(size) {
    setSelectedSize(size)
    setValidationError('')
    setAddSuccessMessage('')
  }

  function handleColorSelect(color) {
    setSelectedColor(color)
    setValidationError('')
    setAddSuccessMessage('')
  }

  async function handleAddToCart(e) {
    e.preventDefault()
    setValidationError('')
    setAddErrorMessage('')
    setAddSuccessMessage('')

    if (!product) return

    // Selections validation
    if (!selectedSize) {
      setValidationError('Please select a size.')
      return
    }
    if (!selectedColor) {
      setValidationError('Please select a color.')
      return
    }
    if (product.stock <= 0) {
      setValidationError('This product is currently out of stock.')
      return
    }
    if (quantity > product.stock) {
      setValidationError(`Only ${product.stock} units available in stock.`)
      return
    }

    try {
      setIsAdding(true)
      await cartCtx.addItem(product._id, selectedSize, selectedColor, quantity)
      setAddSuccessMessage(`Added ${quantity} × ${product.name} (${selectedSize} / ${selectedColor}) to your cart.`)
    } catch (err) {
      const status = err.response?.status
      if (status === 401) {
        setAddErrorMessage('AUTH_REQUIRED')
      } else {
        setAddErrorMessage(err.response?.data?.message || 'Failed to add item to cart. Please try again.')
      }
    } finally {
      setIsAdding(false)
    }
  }

  // Loading skeleton state
  if (isLoading) {
    return (
      <div className="flex-1 bg-ivory">
        <div className="mx-auto w-full max-w-[1400px] animate-pulse px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
          <div className="h-3 w-32 bg-warmgrey" />
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="aspect-[4/5] w-full border border-line bg-warmgrey lg:col-span-7" />
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="h-3 w-24 bg-warmgrey" />
              <div className="h-9 w-3/4 bg-warmgrey" />
              <div className="h-6 w-1/3 bg-warmgrey" />
              <div className="mt-4 h-24 w-full bg-warmgrey" />
              <div className="mt-4 h-12 w-full bg-warmgrey" />
              <div className="h-14 w-full bg-warmgrey" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Not Found state (404 or invalid ID)
  if (isNotFound) {
    return (
      <div className="flex flex-1 items-center justify-center bg-ivory px-4 py-20">
        <div className="flex w-full max-w-lg flex-col items-center border border-line bg-ivory-soft px-6 py-14 text-center">
          <span className="font-display text-5xl leading-none text-warmgrey-dark">404</span>
          <h1 className="mt-4 font-display text-2xl uppercase tracking-tight text-ink">
            Product not found
          </h1>
          <p className="mt-2 text-sm text-muted">
            The product you are looking for does not exist or may have been removed from the
            catalogue.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-ink px-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-cobalt"
          >
            &larr; Return to catalogue
          </Link>
        </div>
      </div>
    )
  }

  // Error state with retry
  if (errorMessage) {
    return (
      <div className="flex flex-1 items-center justify-center bg-ivory px-4 py-20">
        <div
          role="alert"
          className="w-full max-w-md border border-line bg-ivory-soft p-6"
        >
          <span className="flex h-10 w-10 items-center justify-center border border-danger/30 text-sm font-bold text-danger">
            !
          </span>
          <h2 className="mt-4 font-display text-xl uppercase tracking-tight text-ink">
            Unable to load product
          </h2>
          <p className="mt-2 text-sm text-muted">{errorMessage}</p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleRetryLoad}
              className="min-h-[44px] bg-ink px-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-cobalt"
            >
              Retry
            </button>
            <Link
              to="/"
              className="flex min-h-[44px] items-center border border-line px-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink"
            >
              Back to shop
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!product) return null

  const isOutOfStock = product.stock <= 0

  return (
    <div className="flex-1 bg-ivory">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-10 lg:px-10">
        {/* Breadcrumb / Back Link */}
        <div className="flex items-center justify-between border-b border-line pb-4">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to catalogue
          </Link>

          <span className="border border-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            {product.category || 'Apparel'}
          </span>
        </div>

        {/* Product Layout Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Main Image */}
          <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-warmgrey">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />

              <div className="absolute left-0 top-0 flex flex-col items-start gap-1.5 p-3">
                {product.category && (
                  <span className="bg-ivory px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
                    {product.category}
                  </span>
                )}
                {isOutOfStock && (
                  <span className="bg-danger px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                    Sold out
                  </span>
                )}
              </div>

              <span className="absolute bottom-0 right-0 bg-ink px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory">
                Cartify / Studio
              </span>
            </div>
          </div>

          {/* Right Column: Product Info & Purchase Actions */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
                Artist / {product.artist || 'Independent Artist'}
              </p>

              <h1 className="mt-2 font-display text-3xl uppercase leading-[0.95] tracking-tight text-ink sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <span className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
                  ${Number(product.price).toFixed(2)}
                </span>

                <div>
                  {isOutOfStock ? (
                    <span className="inline-flex items-center gap-1.5 border border-danger/30 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-danger">
                      <span className="h-1.5 w-1.5 bg-danger" />
                      Out of stock
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 border border-success/30 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-success">
                      <span className="h-1.5 w-1.5 bg-success" />
                      In stock ({product.stock})
                    </span>
                  )}
                </div>
              </div>

              <div className="border-b border-line py-4">
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Description
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                  {product.description || 'Quality street apparel crafted for comfort and creative expression.'}
                </p>
              </div>

              {/* Add to Cart Form */}
              <form onSubmit={handleAddToCart} className="space-y-5 pt-5">
                {/* Size Selection */}
                {product.sizes && product.sizes.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink">
                        Select size
                      </label>
                      {selectedSize && (
                        <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                          Selected: <strong className="text-ink">{selectedSize}</strong>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {product.sizes.map((size) => {
                        const isSelected = selectedSize === size
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => handleSizeSelect(size)}
                            disabled={isOutOfStock}
                            className={`flex h-11 min-w-[48px] items-center justify-center px-4 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                              isSelected
                                ? 'bg-ink text-ivory'
                                : 'border border-line bg-ivory-soft text-ink hover:border-ink'
                            } ${isOutOfStock ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
                          >
                            {size}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Color Selection */}
                {product.colors && product.colors.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink">
                        Select color
                      </label>
                      {selectedColor && (
                        <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                          Selected: <strong className="text-ink">{selectedColor}</strong>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {product.colors.map((color) => {
                        const isSelected = selectedColor === color
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => handleColorSelect(color)}
                            disabled={isOutOfStock}
                            className={`flex h-11 items-center justify-center px-4 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                              isSelected
                                ? 'bg-ink text-ivory'
                                : 'border border-line bg-ivory-soft text-ink hover:border-ink'
                            } ${isOutOfStock ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
                          >
                            {color}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity Stepper */}
                <div>
                  <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink">
                    Quantity
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center overflow-hidden border border-line bg-ivory-soft">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(-1)}
                        disabled={quantity <= 1 || isOutOfStock}
                        className="flex h-11 w-11 items-center justify-center text-base font-bold text-ink transition-colors hover:bg-warmgrey disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        &minus;
                      </button>
                      <span className="w-12 select-none text-center text-sm font-semibold text-ink">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(1)}
                        disabled={quantity >= product.stock || isOutOfStock}
                        className="flex h-11 w-11 items-center justify-center text-base font-bold text-ink transition-colors hover:bg-warmgrey disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        &#43;
                      </button>
                    </div>

                    <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                      {isOutOfStock ? 'None available' : `Max: ${product.stock}`}
                    </span>
                  </div>
                </div>

                {/* Validation Error Alert */}
                {validationError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 border border-amber/30 bg-amber/5 p-3.5 text-xs font-semibold text-amber"
                  >
                    <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center border border-amber/40 text-[9px] font-bold">
                      !
                    </span>
                    <span>{validationError}</span>
                  </div>
                )}

                {/* API Error Alert */}
                {addErrorMessage && (
                  <div
                    role="alert"
                    className="flex flex-col gap-2 border border-danger/30 bg-danger/5 p-4 text-xs text-danger"
                  >
                    {addErrorMessage === 'AUTH_REQUIRED' ? (
                      <>
                        <div className="text-sm font-bold">Authentication required</div>
                        <p>
                          You need to sign in to your Cartify account to add products to your
                          cart.
                        </p>
                        <Link
                          to="/login"
                          state={{ from: location }}
                          className="inline-flex min-h-[40px] items-center justify-center self-start bg-ink px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-cobalt"
                        >
                          Sign in to continue &rarr;
                        </Link>
                      </>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center border border-danger/40 text-[9px] font-bold">
                          !
                        </span>
                        <span>{addErrorMessage}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Success Feedback Alert */}
                {addSuccessMessage && (
                  <div
                    role="status"
                    className="flex flex-col items-start justify-between gap-3 border border-success/30 bg-success/5 p-4 text-xs text-success sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-2">
                      <svg className="h-5 w-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="font-medium">{addSuccessMessage}</span>
                    </div>
                    <Link
                      to="/cart"
                      className="flex min-h-[36px] items-center whitespace-nowrap bg-success px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-success/90"
                    >
                      View cart &rarr;
                    </Link>
                  </div>
                )}

                {/* Add to Cart Submit Button */}
                <button
                  type="submit"
                  disabled={isOutOfStock || isAdding}
                  className="flex h-14 w-full items-center justify-center gap-2 bg-cobalt text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isAdding ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>Adding to cart...</span>
                    </>
                  ) : isOutOfStock ? (
                    <span>Sold out</span>
                  ) : (
                    <>
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span>Add to cart &bull; ${(Number(product.price) * quantity).toFixed(2)}</span>
                    </>
                  )}
                </button>

                {!user && (
                  <p className="text-center text-[10px] uppercase tracking-[0.14em] text-muted">
                    You will be prompted to sign in when adding to cart.
                  </p>
                )}
              </form>
            </div>

            {/* Trust & Guarantee Information */}
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-line pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4 text-cobalt" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <span>Artist-authentic design</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4 text-cobalt" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span>Secure checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

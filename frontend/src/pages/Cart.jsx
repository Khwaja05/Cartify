import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../context/CartContext'

export default function Cart() {
  const {
    cart,
    isLoading,
    updateItemQuantity,
    removeItem,
    totalCount,
  } = useContext(CartContext)

  const [updatingItemId, setUpdatingItemId] = useState(null)
  const [removingItemId, setRemovingItemId] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleUpdateQuantity(itemId, newQuantity) {
    setErrorMessage('')
    setUpdatingItemId(itemId)
    try {
      await updateItemQuantity(itemId, newQuantity)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to update quantity. Please try again.'
      )
    } finally {
      setUpdatingItemId(null)
    }
  }

  async function handleRemoveItem(itemId) {
    setErrorMessage('')
    setRemovingItemId(itemId)
    try {
      await removeItem(itemId)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to remove item. Please try again.'
      )
    } finally {
      setRemovingItemId(null)
    }
  }

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="flex-1 bg-ivory">
        <div className="mx-auto w-full max-w-[1400px] animate-pulse px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
          <div className="h-10 w-48 bg-warmgrey" />
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4 border border-line bg-ivory-soft p-4">
                  <div className="h-28 w-20 flex-shrink-0 bg-warmgrey" />
                  <div className="flex-1 space-y-3">
                    <div className="h-4 w-3/4 bg-warmgrey" />
                    <div className="h-3 w-1/2 bg-warmgrey" />
                    <div className="h-8 w-32 bg-warmgrey" />
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-4">
              <div className="h-64 border border-line bg-ivory-soft" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Empty cart state
  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center bg-ivory px-4 py-20">
        <div className="flex w-full max-w-lg flex-col items-center border border-line bg-ivory-soft px-6 py-14 text-center">
          <span className="font-display text-4xl leading-none text-warmgrey-dark">00</span>
          <h1 className="mt-3 font-display text-2xl uppercase tracking-tight text-ink">
            Your cart is empty.
          </h1>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Looks like you haven&apos;t added anything yet. Explore the collection and find
            something you love.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-ink px-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-cobalt"
          >
            &larr; Explore collection
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-ivory">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
              Bag / 01
            </p>
            <h1 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              Your cart.
            </h1>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
            {totalCount} {totalCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-3 border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
          >
            <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center border border-danger/40 text-[10px] font-bold">
              !
            </span>
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="ml-auto flex min-h-[44px] min-w-[44px] items-center justify-center text-danger/70 transition-colors hover:text-danger"
              aria-label="Dismiss error"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Cart Items List */}
          <div className="space-y-4 lg:col-span-8">
            {cart.items.map((item, index) => {
              const product = item.product || {}
              const unitPrice = Number(product.price) || 0
              const subtotal = unitPrice * item.quantity
              const isUpdating = updatingItemId === item._id
              const isRemoving = removingItemId === item._id

              return (
                <div
                  key={item._id}
                  className={`border border-line bg-ivory-soft p-4 transition-opacity sm:p-5 ${
                    isRemoving ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex gap-3 sm:gap-4">
                    {/* Product Image */}
                    <Link
                      to={'/products/' + product._id}
                      className="relative h-28 w-20 flex-shrink-0 overflow-hidden border border-line bg-warmgrey sm:h-32 sm:w-24"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name || 'Product'}
                        className="h-full w-full object-cover object-center"
                      />
                    </Link>

                    {/* Product Details */}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">
                            Line {String(index + 1).padStart(2, '0')}
                          </p>
                          <Link
                            to={'/products/' + product._id}
                            className="mt-1 block line-clamp-2 font-display text-sm uppercase leading-tight tracking-tight text-ink transition-colors hover:text-cobalt"
                          >
                            {product.name || 'Product'}
                          </Link>
                          {product.artist && (
                            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                              by {product.artist}
                            </p>
                          )}
                        </div>
                        <span className="whitespace-nowrap font-display text-base text-ink">
                          ${subtotal.toFixed(2)}
                        </span>
                      </div>

                      {/* Variant Info */}
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                        {item.size && (
                          <span>
                            Size: <strong className="text-ink">{item.size}</strong>
                          </span>
                        )}
                        {item.color && (
                          <span>
                            Color: <strong className="text-ink">{item.color}</strong>
                          </span>
                        )}
                        <span className="text-muted/70">${unitPrice.toFixed(2)} each</span>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                        <div className="inline-flex items-center overflow-hidden border border-line bg-ivory">
                          <button
                            type="button"
                            onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                            disabled={item.quantity <= 1 || isUpdating || isRemoving}
                            className="flex h-10 w-10 items-center justify-center text-sm font-bold text-ink transition-colors hover:bg-warmgrey disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Decrease quantity"
                          >
                            &minus;
                          </button>
                          <span className="w-10 select-none text-center text-sm font-semibold text-ink">
                            {isUpdating ? (
                              <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-line border-t-cobalt" />
                            ) : (
                              item.quantity
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                            disabled={
                              (product.stock && item.quantity >= product.stock) ||
                              isUpdating ||
                              isRemoving
                            }
                            className="flex h-10 w-10 items-center justify-center text-sm font-bold text-ink transition-colors hover:bg-warmgrey disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            &#43;
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item._id)}
                          disabled={isRemoving || isUpdating}
                          className="flex min-h-[44px] items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-danger transition-colors hover:text-danger/70 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={'Remove ' + (product.name || 'item') + ' from cart'}
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Back to Catalogue Link */}
            <div className="pt-1">
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Continue shopping
              </Link>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="border border-line bg-ivory-soft lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
                  Order summary
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {totalCount} {totalCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="px-5 py-5">
                <div className="space-y-3 border-b border-line pb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-semibold text-ink">
                      ${Number(cart.totalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Shipping</span>
                    <span className="font-semibold text-success">Free</span>
                  </div>
                </div>

                <div className="flex items-end justify-between pt-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                    Total
                  </span>
                  <span className="font-display text-2xl tracking-tight text-ink">
                    ${Number(cart.totalAmount || 0).toFixed(2)}
                  </span>
                </div>

                <Link
                  to="/checkout"
                  className="mt-5 flex h-14 w-full items-center justify-center bg-cobalt text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark"
                >
                  Proceed to checkout
                </Link>

                <p className="mt-3 text-center text-[10px] uppercase tracking-[0.14em] text-muted">
                  Shipping and taxes calculated at checkout.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

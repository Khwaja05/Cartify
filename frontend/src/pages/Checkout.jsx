import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { placeOrder } from '../api/order.api'

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, isLoading: isCartLoading, clearCartState, totalCount } = useContext(CartContext)

  const [isPlacing, setIsPlacing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handlePlaceOrder() {
    setErrorMessage('')
    setIsPlacing(true)

    try {
      await placeOrder()
      clearCartState()
      navigate('/orders', { replace: true })
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to place order. Please try again.'
      )
    } finally {
      setIsPlacing(false)
    }
  }

  if (isCartLoading) {
    return (
      <div className="flex-1 bg-ivory">
        <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="border-b border-line pb-5">
            <h1 className="font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-2 text-sm text-muted">
              Review your items and confirm your order.
            </p>
          </div>
          <div className="mt-8 border border-line bg-ivory-soft p-8 text-center text-sm text-muted">
            Loading checkout...
          </div>
        </div>
      </div>
    )
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center bg-ivory px-4 py-16">
        <div className="w-full max-w-lg border border-line bg-ivory-soft px-6 py-12 text-center">
          <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
            Your Cart is Empty
          </h1>
          <p className="mt-2 text-sm text-muted">
            Add products to your cart before proceeding to checkout.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-cobalt px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-cobalt-dark"
          >
            Browse Products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-ivory">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Page Heading */}
        <header className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-2 text-sm text-muted">
              Review your selected items and confirm your order below.
            </p>
          </div>

          <Link
            to="/cart"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink underline underline-offset-4 transition-colors hover:text-cobalt"
          >
            Return to Cart
          </Link>
        </header>

        {/* Error Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-6 border border-danger/40 bg-ivory-soft px-4 py-3 text-sm font-medium text-danger"
          >
            {errorMessage}
          </div>
        )}

        {/* Products Being Ordered */}
        <section aria-label="Order items" className="mt-8 border border-line bg-ivory-soft">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Items in Your Order
            </h2>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="divide-y divide-line">
            {cart.items.map((item) => {
              const product = item.product || {}
              const unitPrice = Number(product.price) || 0
              const subtotal = unitPrice * item.quantity

              return (
                <div key={item._id} className="flex items-start gap-4 px-5 py-4">
                  <div className="h-16 w-14 flex-shrink-0 overflow-hidden border border-line bg-warmgrey">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name || 'Product'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-muted">
                        N/A
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="truncate text-sm font-semibold text-ink">
                        {product.name || 'Product'}
                      </p>
                      <span className="whitespace-nowrap text-sm font-semibold text-ink">
                        ${subtotal.toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      {item.size && (
                        <span>
                          Size: <strong className="font-medium text-ink">{item.size}</strong>
                        </span>
                      )}
                      {item.color && (
                        <span>
                          Colour: <strong className="font-medium text-ink">{item.color}</strong>
                        </span>
                      )}
                      <span>
                        Qty: <strong className="font-medium text-ink">{item.quantity}</strong>
                      </span>
                      <span>${unitPrice.toFixed(2)} each</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Order Summary & Confirmation */}
        <section
          aria-label="Order summary"
          className="mt-6 border border-line bg-ivory-soft p-5 sm:p-6"
        >
          <h2 className="border-b border-line pb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Order Summary
          </h2>

          <div className="mt-4 space-y-2.5 border-b border-line pb-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold text-ink">
                ${Number(cart.totalAmount || 0).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Shipping</span>
              <span className="font-semibold text-success">Free</span>
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Total Amount
            </span>
            <span className="font-display text-2xl text-ink">
              ${Number(cart.totalAmount || 0).toFixed(2)}
            </span>
          </div>

          <p className="mt-4 border border-line bg-ivory px-4 py-3 text-xs text-muted">
            This is a simulated checkout for demonstration purposes. No real payment will be charged.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to="/cart"
              className="inline-flex min-h-[44px] items-center justify-center border border-line bg-ivory px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
            >
              Back to Cart
            </Link>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={isPlacing}
              className="min-h-[48px] bg-cobalt px-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPlacing ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

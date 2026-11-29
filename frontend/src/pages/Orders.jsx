import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrders } from '../api/order.api'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [])

  function fetchOrders() {
    getMyOrders()
      .then((data) => {
        setOrders(data.orders || [])
        setErrorMessage('')
      })
      .catch((err) => {
        setErrorMessage(err.response?.data?.message || 'Failed to load your orders.')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage('')
    fetchOrders()
  }

  if (isLoading) {
    return (
      <div className="flex-1 bg-ivory">
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="border-b border-line pb-5">
            <h1 className="font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-muted">
              View your order history and check shipping status.
            </p>
          </div>
          <div className="mt-8 border border-line bg-ivory-soft p-8 text-center text-sm text-muted">
            Loading your orders...
          </div>
        </div>
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="flex flex-1 items-center justify-center bg-ivory px-4 py-16">
        <div role="alert" className="w-full max-w-md border border-line bg-ivory-soft p-6">
          <h2 className="font-display text-xl uppercase tracking-tight text-ink">
            Unable to load orders
          </h2>
          <p className="mt-2 text-sm text-muted">{errorMessage}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 min-h-[44px] bg-cobalt px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-cobalt-dark"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center bg-ivory px-4 py-16">
        <div className="w-full max-w-lg border border-line bg-ivory-soft px-6 py-12 text-center">
          <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
            No Orders Yet
          </h1>
          <p className="mt-2 text-sm text-muted">
            You haven&apos;t placed any orders yet. Once you place an order, it will appear here.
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

  const totalOrdersCount = orders.length
  const processingOrdersCount = orders.filter((order) => order.status === 'Processing').length

  return (
    <div className="flex-1 bg-ivory">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Page Heading */}
        <header className="border-b border-line pb-5">
          <h1 className="font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
            My Orders
          </h1>
          <p className="mt-2 text-sm text-muted">
            View your order history, purchased items, and current delivery status.
          </p>
        </header>

        {/* Compact Order Summary */}
        <section aria-label="Order summary" className="mt-6">
          <div className="grid grid-cols-2 divide-x divide-line border border-line bg-ivory-soft">
            <div className="px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Total Orders
              </p>
              <p className="mt-1 font-display text-2xl text-ink">{totalOrdersCount}</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Processing Orders
              </p>
              <p className="mt-1 font-display text-2xl text-amber">{processingOrdersCount}</p>
            </div>
          </div>
        </section>

        {/* Orders Vertical List */}
        <section aria-label="Order history" className="mt-8 space-y-6">
          {orders.map((order) => {
            const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })
            const isShipped = order.status === 'Shipped'
            const totalItemsCount =
              order.items?.reduce((sum, item) => sum + (item.quantity || 1), 0) || 0

            return (
              <article key={order._id} className="border border-line bg-ivory-soft">
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-ink">
                      Order #{order._id}
                    </p>
                    <p className="mt-1 text-xs text-muted">Placed on {orderDate}</p>
                  </div>

                  <span
                    className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                      isShipped
                        ? 'border-success/40 text-success'
                        : 'border-amber/40 text-amber'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                {/* Purchased Products */}
                <div className="divide-y divide-line">
                  {order.items.map((item, index) => {
                    const unitPrice = Number(item.price) || 0
                    const subtotal = unitPrice * (item.quantity || 1)

                    return (
                      <div key={item._id || index} className="flex items-start gap-4 px-5 py-4">
                        <div className="h-16 w-14 flex-shrink-0 overflow-hidden border border-line bg-warmgrey">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name || 'Product'}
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
                              {item.name || 'Product'}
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
                                Color: <strong className="font-medium text-ink">{item.color}</strong>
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

                {/* Order Footer / Total */}
                <div className="flex items-center justify-between border-t border-line bg-ivory px-5 py-3.5">
                  <span className="text-xs font-medium text-muted">
                    {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                      Order Total
                    </span>
                    <span className="font-display text-lg text-ink">
                      ${Number(order.totalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        {/* Back to Store Link */}
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center border border-line bg-ivory-soft px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders, updateOrderStatus } from '../../api/order.api'

export default function AdminDashboard() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState(null)

  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedOrderIds, setExpandedOrderIds] = useState(new Set())

  useEffect(() => {
    fetchOrders()
  }, [])

  function fetchOrders() {
    getAllOrders()
      .then((data) => {
        setOrders(data.orders || [])
        setErrorMessage('')
      })
      .catch((err) => {
        setErrorMessage(
          err.response?.data?.message || 'Failed to load orders. Please try again.'
        )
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

  function toggleOrderExpanded(orderId) {
    setExpandedOrderIds((prev) => {
      const next = new Set(prev)
      if (next.has(orderId)) {
        next.delete(orderId)
      } else {
        next.add(orderId)
      }
      return next
    })
  }

  async function handleMarkAsShipped(orderId) {
    setErrorMessage('')
    setSuccessMessage('')
    setUpdatingOrderId(orderId)

    try {
      const updatedOrder = await updateOrderStatus(orderId, 'Shipped')
      setOrders((prevOrders) =>
        prevOrders.map((order) => {
          if (order._id === orderId) {
            return {
              ...order,
              status: updatedOrder.status || 'Shipped',
            }
          }
          return order
        })
      )
      setSuccessMessage(`Order #${orderId.slice(-6)} marked as Shipped.`)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to update order status. Please try again.'
      )
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const totalOrdersCount = orders.length
  const processingCount = orders.filter((o) => o.status === 'Processing').length
  const shippedCount = orders.filter((o) => o.status === 'Shipped').length
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0)

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) {
      return false
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const matchesId = order._id.toLowerCase().includes(q)
      const matchesUsername = (order.user?.username || '').toLowerCase().includes(q)
      const matchesEmail = (order.user?.email || '').toLowerCase().includes(q)
      if (!matchesId && !matchesUsername && !matchesEmail) {
        return false
      }
    }

    return true
  })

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
              <span className="text-cobalt">Admin Portal</span>
            </nav>
            <h1 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              Order Fulfillment
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Review customer orders, inspect purchased items, and update shipping status.
            </p>
          </div>

          <Link
            to="/admin/products"
            className="inline-flex min-h-[44px] items-center justify-center bg-ink px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-cobalt"
          >
            Manage Products
          </Link>
        </header>

        {/* Feedback Banners */}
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

        {/* Two-Column Composition: Main (~70%) + Secondary (~30%) */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:items-start">
          {/* Main Column: Order Management */}
          <section aria-label="Recent orders" className="order-2 lg:order-1">
            <div className="flex items-baseline justify-between border-b border-line pb-3">
              <h2 className="font-display text-xl uppercase tracking-tight text-ink">
                Recent Orders
              </h2>
              {!isLoading && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {filteredOrders.length} of {totalOrdersCount}
                </span>
              )}
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="mt-5 border border-line bg-ivory-soft p-8 text-center text-sm text-muted">
                Loading orders...
              </div>
            )}

            {/* Error State */}
            {!isLoading && errorMessage && orders.length === 0 && (
              <div className="mt-5 border border-line bg-ivory-soft p-8 text-center">
                <h3 className="font-display text-lg uppercase tracking-tight text-ink">
                  Unable to load orders
                </h3>
                <p className="mt-1 text-sm text-muted">{errorMessage}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="mt-5 min-h-[44px] bg-ink px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-cobalt"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && filteredOrders.length === 0 && !errorMessage && (
              <div className="mt-5 border border-line bg-ivory-soft p-10 text-center">
                <h3 className="font-display text-lg uppercase tracking-tight text-ink">
                  No orders found
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {searchQuery || statusFilter !== 'all'
                    ? 'No customer orders match your current filter or search.'
                    : 'No customer orders have been placed yet.'}
                </p>
                {(searchQuery || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all')
                      setSearchQuery('')
                    }}
                    className="mt-5 min-h-[44px] border border-line bg-ivory px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            )}

            {/* Compact Order Panels */}
            {!isLoading && filteredOrders.length > 0 && (
              <div className="mt-5 space-y-4">
                {filteredOrders.map((order) => {
                  const isExpanded = expandedOrderIds.has(order._id)
                  const isUpdating = updatingOrderId === order._id
                  const isShipped = order.status === 'Shipped'

                  const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })

                  const customerUsername = order.user?.username || 'Customer'
                  const customerEmail = order.user?.email || 'N/A'
                  const totalItemsCount =
                    order.items?.reduce((sum, item) => sum + (item.quantity || 1), 0) || 0

                  return (
                    <article
                      key={order._id}
                      className="border border-line bg-ivory-soft p-5"
                    >
                      {/* Panel Top Row: ID, Date, Status */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xs font-semibold text-ink">
                            #{order._id.slice(-8)}
                          </span>
                          <span className="text-xs text-muted">{orderDate}</span>
                        </div>

                        <span
                          className={`border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                            isShipped
                              ? 'border-success/40 text-success'
                              : 'border-amber/40 text-amber'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      {/* Panel Middle Row: Customer, Item Count & Total */}
                      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {customerUsername}
                          </p>
                          <p className="truncate text-xs text-muted">{customerEmail}</p>
                        </div>

                        <div className="flex items-baseline gap-6 sm:text-right">
                          <div>
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                              Items
                            </span>
                            <span className="text-sm font-medium text-ink">
                              {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                            </span>
                          </div>

                          <div>
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                              Total
                            </span>
                            <span className="font-display text-lg text-ink">
                              ${Number(order.totalAmount || 0).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Panel Actions Row */}
                      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                        <button
                          type="button"
                          onClick={() => toggleOrderExpanded(order._id)}
                          aria-expanded={isExpanded}
                          className="min-h-[40px] border border-line bg-ivory px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
                        >
                          {isExpanded ? 'Hide Details' : 'View Details'}
                        </button>

                        {!isShipped && (
                          <button
                            type="button"
                            onClick={() => handleMarkAsShipped(order._id)}
                            disabled={isUpdating}
                            className="min-h-[40px] bg-cobalt px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-cobalt-dark disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isUpdating ? 'Updating...' : 'Mark as Shipped'}
                          </button>
                        )}
                      </div>

                      {/* Expandable Order Details */}
                      {isExpanded && (
                        <div className="mt-4 border-t border-line pt-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                            Order Items ({order.items?.length || 0}) &mdash; ID: {order._id}
                          </p>
                          <div className="mt-3 divide-y divide-line border border-line bg-ivory">
                            {order.items?.map((item, idx) => {
                              const unitPrice = Number(item.price) || 0
                              const subtotal = unitPrice * (item.quantity || 1)
                              return (
                                <div
                                  key={item._id || idx}
                                  className="flex items-center justify-between gap-4 px-3.5 py-3"
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    <div className="h-12 w-10 flex-shrink-0 overflow-hidden border border-line bg-warmgrey">
                                      {item.imageUrl ? (
                                        <img
                                          src={item.imageUrl}
                                          alt={item.name}
                                          className="h-full w-full object-cover"
                                        />
                                      ) : (
                                        <div className="flex h-full w-full items-center justify-center text-[10px] text-muted">
                                          N/A
                                        </div>
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-semibold text-ink">
                                        {item.name}
                                      </p>
                                      <p className="mt-0.5 text-xs text-muted">
                                        {item.size ? `Size: ${item.size}` : ''}
                                        {item.size && item.color ? ' · ' : ''}
                                        {item.color ? `Colour: ${item.color}` : ''}
                                        {(item.size || item.color) ? ' · ' : ''}
                                        Qty: {item.quantity} @ ${unitPrice.toFixed(2)}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="whitespace-nowrap text-sm font-semibold text-ink">
                                    ${subtotal.toFixed(2)}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* Secondary Column: Order Overview, Search & Status Filters */}
          <aside aria-label="Order overview" className="order-1 space-y-6 lg:order-2">
            {/* Compact Vertical Statistics */}
            <div className="border border-line bg-ivory-soft p-5">
              <h2 className="border-b border-line pb-3 font-display text-lg uppercase tracking-tight text-ink">
                Order Overview
              </h2>

              <dl className="divide-y divide-line">
                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Total Orders
                  </dt>
                  <dd className="font-display text-xl text-ink">{totalOrdersCount}</dd>
                </div>

                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Processing
                  </dt>
                  <dd className="font-display text-xl text-amber">{processingCount}</dd>
                </div>

                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Shipped
                  </dt>
                  <dd className="font-display text-xl text-success">{shippedCount}</dd>
                </div>

                <div className="flex items-baseline justify-between pt-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Revenue
                  </dt>
                  <dd className="font-display text-xl text-ink">
                    ${totalRevenue.toFixed(2)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Search & Status Filters */}
            <div className="border border-line bg-ivory-soft p-5">
              <div>
                <label
                  htmlFor="admin-order-search"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                >
                  Search Orders
                </label>
                <div className="relative mt-2">
                  <input
                    id="admin-order-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Order ID, name, or email..."
                    className="h-11 w-full border border-line bg-ivory px-3.5 pr-16 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-line pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Filter by Status
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={`flex min-h-[40px] items-center justify-between border px-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                      statusFilter === 'all'
                        ? 'border-ink bg-ink text-ivory'
                        : 'border-line bg-ivory text-ink hover:border-ink'
                    }`}
                  >
                    <span>All</span>
                    <span>{totalOrdersCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatusFilter('Processing')}
                    className={`flex min-h-[40px] items-center justify-between border px-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                      statusFilter === 'Processing'
                        ? 'border-ink bg-ink text-ivory'
                        : 'border-line bg-ivory text-ink hover:border-ink'
                    }`}
                  >
                    <span>Processing</span>
                    <span>{processingCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatusFilter('Shipped')}
                    className={`flex min-h-[40px] items-center justify-between border px-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                      statusFilter === 'Shipped'
                        ? 'border-ink bg-ink text-ivory'
                        : 'border-line bg-ivory text-ink hover:border-ink'
                    }`}
                  >
                    <span>Shipped</span>
                    <span>{shippedCount}</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

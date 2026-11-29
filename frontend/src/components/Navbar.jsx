import { useState, useContext } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { CartContext } from '../context/CartContext'

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const isLoading = auth ? auth.isLoading : false
  const cartCtx = useContext(CartContext)
  const cartCount = cartCtx ? cartCtx.totalCount : 0
  const location = useLocation()
  const navigate = useNavigate()

  function closeMobileMenu() {
    setIsMobileMenuOpen(false)
  }

  function handleSearchAccess() {
    closeMobileMenu()

    if (location.pathname === '/') {
      const section = document.getElementById('catalogue')
      const input = document.getElementById('catalogue-search')

      if (section) {
        section.scrollIntoView({ behavior: 'smooth' })
      }
      if (input) {
        input.focus({ preventScroll: true })
      }
      return
    }

    navigate('/#catalogue')
  }

  return (
    <>
      <div className="bg-cobalt text-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] sm:px-6 lg:px-10">
          <span>Independent artist series</span>
          <span className="hidden sm:inline">AW26 / Global studio collection</span>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-line bg-ivory/95 backdrop-blur">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <div className="flex h-16 items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="flex min-h-[44px] items-center font-display text-xl uppercase tracking-tight text-ink sm:text-2xl"
            >
              Cartify<span className="text-cobalt">.</span>
            </Link>

            <nav className="hidden items-center gap-8 md:flex lg:justify-center" aria-label="Primary">
              <Link
                to="/"
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-cobalt"
              >
                Home
              </Link>
              <Link
                to="/#catalogue"
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-cobalt"
              >
                Shop
              </Link>
              <Link
                to="/cart"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-cobalt"
              >
                Cart
                {cartCount > 0 && (
                  <span className="inline-flex min-w-[18px] items-center justify-center bg-cobalt px-1 py-0.5 text-[10px] font-bold leading-none text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link
                to="/orders"
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-cobalt"
              >
                Orders
              </Link>
            </nav>

            <div className="hidden items-center gap-3 md:flex lg:justify-end">
              <button
                type="button"
                onClick={handleSearchAccess}
                aria-label="Search products"
                className="flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors hover:border-cobalt hover:text-cobalt"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {!isLoading && (
                user ? (
                  <>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt transition-colors hover:text-cobalt-dark"
                      >
                        Admin
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      className="flex min-h-[40px] items-center gap-2 border border-line py-1 pl-1 pr-3 transition-colors hover:border-cobalt"
                    >
                      <span className="flex h-8 w-8 items-center justify-center bg-ink text-xs font-bold uppercase text-ivory">
                        {(user.username || 'U').charAt(0)}
                      </span>
                      <span className="max-w-[120px] truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                        {user.username || 'Profile'}
                      </span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:text-cobalt"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      className="inline-flex min-h-[40px] items-center bg-cobalt px-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark"
                    >
                      Join
                    </Link>
                  </>
                )
              )}
            </div>

            <div className="flex items-center gap-1 md:hidden">
              <button
                type="button"
                onClick={handleSearchAccess}
                aria-label="Search products"
                className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-cobalt"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              <Link
                to="/cart"
                aria-label="Open cart"
                className="relative flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-cobalt"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute right-0 top-1 inline-flex min-w-[16px] items-center justify-center bg-cobalt px-1 text-[9px] font-bold leading-4 text-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-cobalt"
                aria-expanded={isMobileMenuOpen}
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="border-t border-line bg-ivory px-4 pb-6 pt-4 md:hidden">
            <nav className="flex flex-col divide-y divide-line" aria-label="Mobile">
              <Link
                to="/"
                onClick={closeMobileMenu}
                className="flex min-h-[52px] items-center justify-between py-2 font-display text-2xl uppercase tracking-tight text-ink"
              >
                Home
                <span className="text-cobalt">&rarr;</span>
              </Link>
              <Link
                to="/#catalogue"
                onClick={closeMobileMenu}
                className="flex min-h-[52px] items-center justify-between py-2 font-display text-2xl uppercase tracking-tight text-ink"
              >
                Shop
                <span className="text-cobalt">&rarr;</span>
              </Link>
              <Link
                to="/cart"
                onClick={closeMobileMenu}
                className="flex min-h-[52px] items-center justify-between py-2 font-display text-2xl uppercase tracking-tight text-ink"
              >
                <span>
                  Cart
                  {cartCount > 0 && (
                    <span className="ml-2 align-middle text-base text-cobalt">({cartCount})</span>
                  )}
                </span>
                <span className="text-cobalt">&rarr;</span>
              </Link>
              <Link
                to="/orders"
                onClick={closeMobileMenu}
                className="flex min-h-[52px] items-center justify-between py-2 font-display text-2xl uppercase tracking-tight text-ink"
              >
                Orders
                <span className="text-cobalt">&rarr;</span>
              </Link>

              {!isLoading && (
                user ? (
                  <>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={closeMobileMenu}
                        className="flex min-h-[52px] items-center justify-between py-2 font-display text-2xl uppercase tracking-tight text-cobalt"
                      >
                        Admin
                        <span>&rarr;</span>
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      onClick={closeMobileMenu}
                      className="flex min-h-[52px] items-center justify-between py-2 font-display text-2xl uppercase tracking-tight text-ink"
                    >
                      {user.username}
                      <span className="text-cobalt">&rarr;</span>
                    </Link>
                  </>
                ) : (
                  <div className="flex flex-col gap-3 pt-4">
                    <Link
                      to="/login"
                      onClick={closeMobileMenu}
                      className="flex min-h-[44px] items-center justify-center border border-ink px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-ivory"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMobileMenu}
                      className="flex min-h-[44px] items-center justify-center bg-cobalt px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark"
                    >
                      Create account
                    </Link>
                  </div>
                )
              )}
            </nav>
          </div>
        )}
      </header>
    </>
  )
}

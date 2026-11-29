import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

export default function Profile() {
  const navigate = useNavigate()
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null

  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleLogout() {
    setErrorMessage('')
    setIsLoggingOut(true)

    try {
      await auth.logout()
      navigate('/', { replace: true })
    } catch {
      setErrorMessage('Failed to log out. Please try again.')
      setIsLoggingOut(false)
    }
  }

  if (!user) return null

  const isAdmin = user.role === 'admin'

  return (
    <div className="flex-1 bg-ivory">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Page Header */}
        <div className="border-b border-line pb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
            Account / Profile
          </p>
          <h1 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
            Your profile.
          </h1>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Identity Panel */}
          <div className="border border-line bg-ink p-6 text-ivory sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-cobalt">
                Account / 01
              </p>
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory/40">
                Cartify
              </span>
            </div>

            <div className="mt-8 flex h-20 w-20 items-center justify-center bg-cobalt font-display text-3xl uppercase text-white">
              {user.username ? user.username.charAt(0) : 'U'}
            </div>

            <h2 className="mt-5 break-words font-display text-3xl uppercase leading-tight tracking-tight">
              {user.username}
            </h2>
            <p className="mt-1 break-all text-sm text-ivory/60">{user.email}</p>

            <span
              className={`mt-4 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                isAdmin
                  ? 'border-cobalt/50 text-cobalt'
                  : 'border-ivory/25 text-ivory/70'
              }`}
            >
              {isAdmin && (
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              )}
              {user.role || 'Customer'}
            </span>

            <div className="mt-8 border-t border-ivory/15 pt-2">
              <Link
                to="/orders"
                className="flex min-h-[44px] items-center justify-between py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:text-cobalt"
              >
                Order archive
                <span aria-hidden="true">&rarr;</span>
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex min-h-[44px] items-center justify-between border-t border-ivory/15 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:text-cobalt"
                >
                  Admin dashboard
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              )}
            </div>
          </div>

          {/* Account Details Panel */}
          <div className="border border-line bg-ivory-soft lg:col-span-7">
            <div className="border-b border-line px-5 py-3">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
                Account details
              </h2>
            </div>

            <dl className="divide-y divide-line">
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                  Username
                </dt>
                <dd className="max-w-[60%] break-all text-right text-sm font-semibold text-ink">
                  {user.username}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                  Email
                </dt>
                <dd className="max-w-[60%] break-all text-right text-sm font-semibold text-ink">
                  {user.email}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                  Account role
                </dt>
                <dd className="text-right text-sm font-semibold uppercase tracking-[0.1em] text-ink">
                  {user.role || 'Customer'}
                </dd>
              </div>
            </dl>

            {errorMessage && (
              <div className="px-5 pt-4">
                <div
                  role="alert"
                  className="flex items-center gap-2 border border-danger/30 bg-danger/5 p-3.5 text-sm text-danger"
                >
                  <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center border border-danger/40 text-[9px] font-bold">
                    !
                  </span>
                  <span>{errorMessage}</span>
                </div>
              </div>
            )}

            <div className="border-t border-line px-5 py-5">
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-ink px-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-ivory disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isLoggingOut ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    <span>Signing out...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span>Sign out</span>
                  </>
                )}
              </button>
              <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-muted">
                You will be returned to the storefront.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

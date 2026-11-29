import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const MEMBER_POINTS = [
  { index: '01', label: 'Order tracking' },
  { index: '02', label: 'Saved details' },
  { index: '03', label: 'First access to drops' },
]

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const isLoading = auth ? auth.isLoading : false
  const navigate = useNavigate()

  // Redirect if already authenticated
  useEffect(() => {
    if (!isLoading && user) {
      navigate('/', { replace: true })
    }
  }, [user, isLoading, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage('')

    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()

    // Frontend validation
    if (!trimmedUsername) {
      setErrorMessage('Please enter a username.')
      return
    }
    if (trimmedUsername.length < 3) {
      setErrorMessage('Username must be at least 3 characters.')
      return
    }
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.')
      return
    }
    if (!password) {
      setErrorMessage('Please enter a password.')
      return
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    try {
      setIsSubmitting(true)
      // Send only { username, email, password } to backend — confirmPassword is frontend validation only
      if (auth?.register) {
        await auth.register({
          username: trimmedUsername,
          email: trimmedEmail,
          password,
        })
      }
      navigate('/', { replace: true })
    } catch (err) {
      const serverMessage = err.response?.data?.message || 'Failed to register account. Please try again.'
      setErrorMessage(serverMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex-1 bg-ivory">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 lg:min-h-[calc(100vh_-_96px)] lg:grid-cols-12">
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-ink p-10 text-ivory lg:col-span-5 lg:flex xl:p-14">
          <div>
            <div className="flex items-center justify-between">
              <Link
                to="/"
                className="font-display text-2xl uppercase tracking-tight text-ivory"
              >
                Cartify<span className="text-cobalt">.</span>
              </Link>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ivory/40">
                Membership / 02
              </span>
            </div>

            <div className="mt-16">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-cobalt">
                Join the studio
              </p>
              <h2 className="mt-4 font-display text-4xl uppercase leading-[0.95] tracking-tight xl:text-5xl">
                Build your archive.
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/60">
                Create an account to keep orders, sizes, and details in one place &mdash;
                ready for the next drop.
              </p>
            </div>
          </div>

          <div>
            <ul className="divide-y divide-ivory/15 border-y border-ivory/15">
              {MEMBER_POINTS.map((point) => (
                <li key={point.index} className="flex items-center gap-4 py-3.5">
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-cobalt">
                    {point.index}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/80">
                    {point.label}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/40">
              Cartify / AW26 &mdash; Independent streetwear
            </p>
          </div>
        </aside>

        <div className="lg:col-span-7">
          <div className="mx-auto flex w-full max-w-xl flex-col px-4 py-10 sm:px-6 sm:py-14 lg:px-12 lg:py-16">
            <Link
              to="/"
              className="mb-8 font-display text-xl uppercase tracking-tight text-ink lg:hidden"
            >
              Cartify<span className="text-cobalt">.</span>
            </Link>

            <div className="flex items-center justify-between">
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to shop
              </Link>
              <span className="border border-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Create account
              </span>
            </div>

            <div className="mt-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
                Membership
              </p>
              <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-ink sm:text-5xl">
                Join the studio.
              </h1>
              <p className="mt-3 text-sm text-muted">
                Create your account and start exploring the collection.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
              >
                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center border border-danger/40 text-[10px] font-bold">
                  !
                </span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="reg-username"
                  className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
                >
                  Username
                </label>
                <input
                  id="reg-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. alex_streetwear"
                  required
                  disabled={isSubmitting}
                  className="h-12 w-full border border-line bg-ivory-soft px-4 text-sm text-ink placeholder:text-muted transition-colors focus:border-cobalt focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
                >
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  required
                  disabled={isSubmitting}
                  className="h-12 w-full border border-line bg-ivory-soft px-4 text-sm text-ink placeholder:text-muted transition-colors focus:border-cobalt focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="reg-password"
                    className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
                  >
                    Password
                  </label>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                    Min. 6 chars
                  </span>
                </div>
                <div className="relative flex items-center">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    required
                    disabled={isSubmitting}
                    className="h-12 w-full border border-line bg-ivory-soft pl-4 pr-12 text-sm text-ink placeholder:text-muted transition-colors focus:border-cobalt focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1 flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-ink"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-ink"
                >
                  Confirm password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your password"
                    required
                    disabled={isSubmitting}
                    className="h-12 w-full border border-line bg-ivory-soft pl-4 pr-12 text-sm text-ink placeholder:text-muted transition-colors focus:border-cobalt focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-1 flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-ink"
                    aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                  >
                    {showConfirmPassword ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-12 w-full items-center justify-center gap-2 bg-cobalt text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create account</span>
                      <span aria-hidden="true">&rarr;</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 border-t border-line pt-6 text-sm text-muted">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-ink underline decoration-cobalt decoration-2 underline-offset-4 transition-colors hover:text-cobalt"
              >
                Sign in
              </Link>
            </div>

            <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
              Secure registration / Cartify
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

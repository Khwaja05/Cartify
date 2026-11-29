import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-ink text-ivory">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-cobalt">
              Cartify
            </p>
            <Link
              to="/"
              className="mt-3 block font-display text-4xl uppercase leading-none tracking-tight text-ivory sm:text-6xl"
            >
              Cartify<span className="text-cobalt">.</span>
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/60">
              Independent streetwear and artist-led graphics, built for people who would
              rather set the tone than follow it.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ivory/40">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  to="/#catalogue"
                  className="text-sm text-ivory/70 transition-colors hover:text-cobalt"
                >
                  Catalogue
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-sm text-ivory/70 transition-colors hover:text-cobalt"
                >
                  Cart
                </Link>
              </li>
              <li>
                <Link
                  to="/orders"
                  className="text-sm text-ivory/70 transition-colors hover:text-cobalt"
                >
                  Orders
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ivory/40">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  to="/profile"
                  className="text-sm text-ivory/70 transition-colors hover:text-cobalt"
                >
                  Profile
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-sm text-ivory/70 transition-colors hover:text-cobalt"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-sm text-ivory/70 transition-colors hover:text-cobalt"
                >
                  Create account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-ivory/15 pt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/40 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {CURRENT_YEAR} Cartify</span>
          <span>Independent streetwear / Artist-led</span>
        </div>
      </div>
    </footer>
  )
}

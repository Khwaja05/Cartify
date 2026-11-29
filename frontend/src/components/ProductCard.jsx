import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  if (!product) return null

  const { _id, name, artist, category, price, imageUrl } = product

  return (
    <article className="group">
      <Link to={`/products/${_id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-warmgrey">
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {category && (
            <span className="absolute left-0 top-0 bg-ivory px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
              {category}
            </span>
          )}
          <span className="absolute bottom-0 right-0 bg-cobalt px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white opacity-0 transition-opacity group-hover:opacity-100">
            View
          </span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3 border-t border-line pt-3">
          <div className="min-w-0">
            {artist && (
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                {artist}
              </p>
            )}
            <h3 className="mt-1 line-clamp-2 font-display text-sm uppercase leading-tight tracking-tight text-ink">
              {name}
            </h3>
          </div>
          <p className="whitespace-nowrap text-sm font-semibold text-ink">
            ${Number(price).toFixed(2)}
          </p>
        </div>
        <span className="mt-2 inline-block text-[10px] font-semibold uppercase tracking-[0.18em] text-cobalt sm:hidden">
          View details &rarr;
        </span>
      </Link>
    </article>
  )
}

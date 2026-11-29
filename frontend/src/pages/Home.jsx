import { useState, useEffect, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getProducts } from '../api/product.api'
import ProductCard from '../components/ProductCard'

const CATEGORIES = [
  { id: 'all', label: 'All', image: '/assets/products/hoodies/tie-dye-hoodie.jpg' },
  { id: 'T-Shirts', label: 'T-Shirts', image: '/assets/products/tshirts/brush-stroke-tee.jpg' },
  { id: 'Hoodies', label: 'Hoodies', image: '/assets/products/hoodies/graphic-hoodie.jpg' },
  { id: 'Hats', label: 'Hats', image: '/assets/products/hats/embroidered-cap.jpg' },
]

const HERO_IMAGE = '/assets/products/hoodies/graphic-hoodie.jpg'
const EDITORIAL_IMAGE = '/assets/products/hoodies/zip-up-hoodie.jpg'

const EDITORIAL_POINTS = [
  { index: '01', label: 'Heavyweight cotton' },
  { index: '02', label: 'Artist-led graphics' },
  { index: '03', label: 'Limited production runs' },
]

export default function Home() {
  const location = useLocation()

  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedArtist, setSelectedArtist] = useState('all')
  const [selectedSort, setSelectedSort] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)

  const [dynamicArtists, setDynamicArtists] = useState([])

  const fetchCatalogue = useCallback(() => {
    const params = {
      page: currentPage,
      limit: 12,
      sort: selectedSort,
    }

    if (searchQuery.trim()) {
      params.search = searchQuery.trim()
    }
    if (selectedCategory !== 'all') {
      params.category = selectedCategory
    }
    if (selectedArtist !== 'all') {
      params.artist = selectedArtist
    }

    getProducts(params)
      .then((data) => {
        const items = data.products || []
        const newTotalPages = data.totalPages || 1
        setProducts(items)
        setTotalPages(newTotalPages)
        setTotalProducts(data.totalProducts || items.length)
        setErrorMessage('')

        if (currentPage > newTotalPages) {
          setCurrentPage(1)
        }

        if (items.length > 0) {
          setDynamicArtists((prev) => {
            const artistSet = new Set(prev)
            items.forEach((item) => {
              if (item.artist && item.artist.trim()) {
                artistSet.add(item.artist.trim())
              }
            })
            return Array.from(artistSet).sort()
          })
        }
      })
      .catch((err) => {
        const message = err.response?.data?.message || 'Unable to connect to catalogue. Please check your connection and retry.'
        setErrorMessage(message)
        setProducts([])
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [currentPage, searchQuery, selectedCategory, selectedArtist, selectedSort])

  useEffect(() => {
    fetchCatalogue()
  }, [fetchCatalogue])

  useEffect(() => {
    if (location.hash !== '#catalogue') {
      return
    }

    const section = document.getElementById('catalogue')
    const input = document.getElementById('catalogue-search')

    if (section) {
      section.scrollIntoView({ behavior: 'smooth' })
    }
    if (input) {
      input.focus({ preventScroll: true })
    }
  }, [location.hash])

  const featuredProducts = products.slice(0, 4)
  const leadProduct = featuredProducts[0]
  const supportingProducts = featuredProducts.slice(1, 4)

  function handleSearchSubmit(e) {
    e.preventDefault()
    setIsLoading(true)
    setErrorMessage('')
    setCurrentPage(1)
    setSearchQuery(searchInput)
  }

  function handleClearSearch() {
    setIsLoading(true)
    setErrorMessage('')
    setSearchInput('')
    setSearchQuery('')
    setCurrentPage(1)
  }

  function handleCategorySelect(catId) {
    setIsLoading(true)
    setErrorMessage('')
    setSelectedCategory(catId)
    setCurrentPage(1)
  }

  function handleArtistChange(e) {
    setIsLoading(true)
    setErrorMessage('')
    setSelectedArtist(e.target.value)
    setCurrentPage(1)
  }

  function handleSortChange(e) {
    setIsLoading(true)
    setErrorMessage('')
    setSelectedSort(e.target.value)
    setCurrentPage(1)
  }

  function handleResetAllFilters() {
    setIsLoading(true)
    setErrorMessage('')
    setSearchInput('')
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedArtist('all')
    setSelectedSort('newest')
    setCurrentPage(1)
  }

  function handlePreviousPage() {
    if (currentPage > 1) {
      setIsLoading(true)
      setErrorMessage('')
      setCurrentPage((prev) => prev - 1)
      scrollToCatalogue()
    }
  }

  function handleNextPage() {
    if (currentPage < totalPages) {
      setIsLoading(true)
      setErrorMessage('')
      setCurrentPage((prev) => prev + 1)
      scrollToCatalogue()
    }
  }

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage('')
    fetchCatalogue()
  }

  function scrollToCatalogue() {
    const el = document.getElementById('catalogue')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  function scrollToFeatured() {
    const el = document.getElementById('featured')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="flex-1 bg-ivory text-ink">
      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-8 px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:pb-16 lg:pt-16">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
                <span className="h-px w-8 bg-cobalt" />
                Autumn / Winter 2026 &mdash; Independent artist series
              </p>

              <h1 className="mt-6 font-display text-[3.25rem] uppercase leading-[0.9] tracking-tight text-ink sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
                <span className="block">Streetwear</span>
                <span className="block">without</span>
                <span className="block text-cobalt">permission.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Heavyweight staples and artist-led graphics, made in limited runs for people
                who set the tone instead of following it.
              </p>
            </div>

            <div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={scrollToCatalogue}
                  className="inline-flex min-h-[48px] items-center justify-center bg-cobalt px-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark"
                >
                  Shop the collection
                </button>

                <button
                  type="button"
                  onClick={scrollToFeatured}
                  className="inline-flex min-h-[44px] items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:text-cobalt"
                >
                  View lookbook
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
              </div>

              <dl className="mt-10 grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
                <div className="pr-3">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">Drop</dt>
                  <dd className="mt-1 font-display text-sm uppercase text-ink">AW26</dd>
                </div>
                <div className="px-3">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">Categories</dt>
                  <dd className="mt-1 font-display text-sm uppercase text-ink">03</dd>
                </div>
                <div className="pl-3">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">Format</dt>
                  <dd className="mt-1 font-display text-sm uppercase text-ink">Artist-led</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative min-h-[380px] overflow-hidden border border-line bg-warmgrey sm:min-h-[500px] lg:h-full">
              <img
                src={HERO_IMAGE}
                alt="Model wearing a heavyweight Cartify graphic hoodie"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span className="absolute left-0 top-0 bg-ivory px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink">
                AW26 / Look 01
              </span>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-ink/85 p-4 sm:p-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cobalt">Studio series</p>
                  <p className="mt-1 font-display text-lg uppercase leading-tight text-ivory">Afterhours Graphic Hoodie</p>
                </div>
                <button
                  type="button"
                  onClick={scrollToCatalogue}
                  className="flex min-h-[40px] items-center gap-2 border border-ivory/30 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:border-cobalt hover:text-cobalt"
                >
                  Shop
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-ivory-soft">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
                Shop by category
              </p>
              <h2 className="mt-2 font-display text-2xl uppercase tracking-tight text-ink sm:text-3xl">
                Four ways in
              </h2>
            </div>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-muted sm:block">
              01 &mdash; 04
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {CATEGORIES.map((cat, index) => {
              const isActive = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    handleCategorySelect(cat.id)
                    scrollToCatalogue()
                  }}
                  aria-pressed={isActive}
                  className={`group relative aspect-[4/5] overflow-hidden border text-left transition-colors ${
                    isActive ? 'border-cobalt' : 'border-line hover:border-ink'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-ink/35" aria-hidden="true" />
                  <span className="absolute left-0 top-0 bg-ivory px-2 py-1 text-[10px] font-semibold tracking-[0.18em] text-ink">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-ivory/15 bg-ink/90 p-3 sm:p-4">
                    <span className="font-display text-sm uppercase leading-tight text-ivory sm:text-base">
                      {cat.label}
                    </span>
                    <span
                      className={`flex h-7 w-7 flex-shrink-0 items-center justify-center text-xs ${
                        isActive ? 'bg-cobalt text-white' : 'bg-ivory text-ink'
                      }`}
                      aria-hidden="true"
                    >
                      &rarr;
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[280px] overflow-hidden border border-line lg:col-span-7 lg:min-h-[440px]">
              <img
                src={EDITORIAL_IMAGE}
                alt="Cartify zip-up hoodie photographed against a concrete wall"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span className="absolute bottom-0 left-0 bg-ivory px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink">
                Campaign / Everyday Zip Hoodie
              </span>
            </div>

            <div className="flex flex-col justify-between border border-line border-t-0 bg-ink p-6 text-ivory sm:p-10 lg:col-span-5 lg:border-l-0 lg:border-t">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-cobalt">
                  The Cartify standard
                </p>
                <h2 className="mt-4 font-display text-3xl uppercase leading-[0.95] tracking-tight sm:text-4xl">
                  Built in the studio. Worn on the street.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ivory/60">
                  Every piece starts as an artist sketch and ends as a heavyweight staple. No
                  filler drops, no trend cycles &mdash; just graphics worth wearing.
                </p>
              </div>

              <div>
                <ul className="mt-8 divide-y divide-ivory/15 border-y border-ivory/15">
                  {EDITORIAL_POINTS.map((point) => (
                    <li key={point.index} className="flex items-center gap-4 py-3">
                      <span className="text-[10px] font-semibold tracking-[0.18em] text-cobalt">
                        {point.index}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/80">
                        {point.label}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    handleCategorySelect('Hoodies')
                    scrollToCatalogue()
                  }}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-cobalt px-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-cobalt-dark"
                >
                  Shop hoodies
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="featured" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
                Editorial selection
              </p>
              <h2 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
                Featured pieces
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
                A rotating edit of the strongest pieces in the current drop.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToCatalogue}
              className="inline-flex min-h-[44px] w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:text-cobalt"
            >
              Explore all products
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>

          {isLoading && !leadProduct && (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="border border-line bg-ivory-soft lg:col-span-7">
                <div className="aspect-[4/3] w-full animate-pulse bg-warmgrey" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-24 animate-pulse bg-warmgrey" />
                  <div className="h-6 w-2/3 animate-pulse bg-warmgrey" />
                  <div className="h-4 w-20 animate-pulse bg-warmgrey" />
                </div>
              </div>
              <div className="flex flex-col gap-4 lg:col-span-5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-28 animate-pulse border border-line bg-ivory-soft" />
                ))}
              </div>
            </div>
          )}

          {leadProduct && (
            <div
              className={`mt-8 grid grid-cols-1 gap-6 lg:gap-8 ${
                supportingProducts.length > 0 ? 'lg:grid-cols-12' : ''
              }`}
            >
              <article
                className={`group flex flex-col border border-line bg-ivory-soft ${
                  supportingProducts.length > 0 ? 'lg:col-span-7' : ''
                }`}
              >
                <Link
                  to={`/products/${leadProduct._id}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-warmgrey sm:aspect-[16/10]"
                >
                  <img
                    src={leadProduct.imageUrl}
                    alt={leadProduct.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  {leadProduct.category && (
                    <span className="absolute left-0 top-0 bg-ivory px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
                      {leadProduct.category}
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                        {leadProduct.artist}
                      </span>
                      <h3 className="mt-1 font-display text-2xl uppercase leading-tight tracking-tight text-ink sm:text-3xl">
                        <Link
                          to={`/products/${leadProduct._id}`}
                          className="transition-colors hover:text-cobalt"
                        >
                          {leadProduct.name}
                        </Link>
                      </h3>
                    </div>
                    <span className="whitespace-nowrap border border-line bg-ivory px-3 py-1.5 text-sm font-semibold text-ink">
                      ${Number(leadProduct.price).toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">
                    {leadProduct.description}
                  </p>

                  <Link
                    to={`/products/${leadProduct._id}`}
                    className="mt-6 inline-flex min-h-[44px] w-fit items-center gap-2 border-b border-cobalt pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt transition-colors hover:text-cobalt-dark"
                  >
                    Product details
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </article>

              {supportingProducts.length > 0 && (
                <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-5">
                  {supportingProducts.map((product, index) => (
                    <Link
                      key={product._id}
                      to={`/products/${product._id}`}
                      className="group flex flex-1 gap-4 border border-line bg-ivory-soft p-3 transition-colors hover:border-ink sm:p-4"
                    >
                      <div className="relative h-24 w-20 flex-shrink-0 overflow-hidden bg-warmgrey sm:h-28 sm:w-24">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute left-0 top-0 bg-ivory px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.14em] text-ink">
                          {String(index + 2).padStart(2, '0')}
                        </span>
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                          {product.artist}
                        </span>
                        <h3 className="mt-1 line-clamp-2 font-display text-sm uppercase leading-tight tracking-tight text-ink sm:text-base">
                          {product.name}
                        </h3>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-ink">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cobalt">
                            View &rarr;
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section id="catalogue" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted">
                The complete catalogue
              </p>
              <h2 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
                Shop all pieces
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
                Browse tees, hoodies, and caps created with independent artists.
              </p>
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
              Showing <span className="text-ink">{totalProducts}</span> products
            </p>
          </div>

          <div className="mt-6 border border-line bg-ivory-soft">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
                Filter ledger
              </span>
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:text-cobalt"
              >
                Reset
              </button>
            </div>

            <div className="flex flex-col gap-3 p-3 sm:p-4 xl:flex-row xl:items-center">
              <form onSubmit={handleSearchSubmit} className="relative w-full xl:max-w-md">
                <label htmlFor="catalogue-search" className="sr-only">Search products</label>
                <svg
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  id="catalogue-search"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search apparel, artist, category..."
                  className="h-11 w-full border border-line bg-ivory pl-10 pr-28 text-sm text-ink placeholder:text-muted transition-colors focus:border-cobalt focus:outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-[4.75rem] top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
                    aria-label="Clear search"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 inline-flex h-8 -translate-y-1/2 items-center bg-ink px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-cobalt"
                >
                  Search
                </button>
              </form>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:flex xl:flex-1">
                <div className="relative w-full xl:flex-1">
                  <label htmlFor="category-select" className="sr-only">Filter by category</label>
                  <select
                    id="category-select"
                    value={selectedCategory}
                    onChange={(e) => handleCategorySelect(e.target.value)}
                    className="h-11 w-full cursor-pointer appearance-none border border-line bg-ivory px-3 pr-9 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink focus:border-cobalt focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.id === 'all' ? 'All categories' : cat.label}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>

                <div className="relative w-full xl:flex-1">
                  <label htmlFor="artist-select" className="sr-only">Filter by artist</label>
                  <select
                    id="artist-select"
                    value={selectedArtist}
                    onChange={handleArtistChange}
                    className="h-11 w-full cursor-pointer appearance-none border border-line bg-ivory px-3 pr-9 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink focus:border-cobalt focus:outline-none"
                  >
                    <option value="all">All artists</option>
                    {selectedArtist !== 'all' && !dynamicArtists.includes(selectedArtist) && (
                      <option value={selectedArtist}>{selectedArtist}</option>
                    )}
                    {dynamicArtists.map((artist) => (
                      <option key={artist} value={artist}>
                        {artist}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>

                <div className="relative w-full xl:flex-1">
                  <label htmlFor="sort-select" className="sr-only">Sort products</label>
                  <select
                    id="sort-select"
                    value={selectedSort}
                    onChange={handleSortChange}
                    className="h-11 w-full cursor-pointer appearance-none border border-line bg-ivory px-3 pr-9 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink focus:border-cobalt focus:outline-none"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                  <svg
                    className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {!isLoading && errorMessage && (
            <div
              role="alert"
              className="mt-8 flex flex-col items-start gap-4 border border-danger/30 bg-ivory-soft p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center border border-danger/30 text-sm font-bold text-danger">
                  !
                </span>
                <div>
                  <h3 className="font-display text-base uppercase tracking-tight text-ink">
                    Catalogue offline
                  </h3>
                  <p className="mt-1 text-sm text-muted">{errorMessage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[44px] border border-ink px-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-ivory"
              >
                Retry loading
              </button>
            </div>
          )}

          {isLoading && (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="flex flex-col gap-3">
                  <div className="aspect-[4/5] w-full animate-pulse bg-warmgrey" />
                  <div className="h-3 w-1/3 animate-pulse bg-warmgrey" />
                  <div className="h-4 w-3/4 animate-pulse bg-warmgrey" />
                  <div className="h-4 w-1/4 animate-pulse bg-warmgrey" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && !errorMessage && products.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          {!isLoading && !errorMessage && products.length === 0 && (
            <div className="mt-8 flex flex-col items-center justify-center border border-line bg-ivory-soft px-4 py-16 text-center">
              <span className="font-display text-4xl text-warmgrey-dark">00</span>
              <h3 className="mt-3 font-display text-xl uppercase tracking-tight text-ink">
                No pieces found
              </h3>
              <p className="mt-2 max-w-sm text-sm text-muted">
                We couldn&apos;t find any products matching your current filters or search terms.
              </p>
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="mt-6 min-h-[44px] bg-ink px-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-cobalt"
              >
                Reset filters
              </button>
            </div>
          )}

          {!isLoading && !errorMessage && totalPages > 1 && (
            <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                Page {currentPage} of {totalPages}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePreviousPage}
                  disabled={currentPage <= 1}
                  className="flex min-h-[44px] items-center justify-center border border-line px-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-transparent disabled:hover:text-ink"
                >
                  &larr; Previous
                </button>

                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={currentPage >= totalPages}
                  className="flex min-h-[44px] items-center justify-center border border-line px-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-transparent disabled:hover:text-ink"
                >
                  Next &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

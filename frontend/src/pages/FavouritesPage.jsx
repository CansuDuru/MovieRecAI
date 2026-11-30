import { useState, useMemo, useCallback } from 'react'
import { Link }              from 'react-router-dom'
import { useFavourites }     from '../context/FavouritesContext'
import { useLang }           from '../context/LanguageContext'
import { useToast }          from '../hooks/useToast'
import { FAV_STRINGS, STRINGS } from '../data/i18n'
import { StatsRow }          from '../components/favourites/StatsRow'
import { FilterBar }         from '../components/favourites/FilterBar'
import { FilmGrid }          from '../components/favourites/FilmGrid'
import { DetailModal }       from '../components/favourites/DetailModal'
import { RecsFromFavs }      from '../components/favourites/RecsFromFavs'
import { Toast }             from '../components/shared/Toast'
import { LoadingDots }       from '../components/shared/States'

export const FavouritesPage = () => {
  const { favs, loading, toggleFav } = useFavourites()
  const { lang }                     = useLang()
  const { toast, showToast }         = useToast()
  const ft = useCallback((key) => FAV_STRINGS[lang]?.[key] ?? key, [lang])

  const [activeFilters, setActiveFilters] = useState(new Set())
  const [sort, setSort]                   = useState('date')
  const [detailId, setDetailId]           = useState(null)

  // ── Filtre toggle ────────────────────────────────────────────────────
  const handleToggleFilter = useCallback((mood) => {
    setActiveFilters((prev) => {
      const next = new Set(prev)
      next.has(mood) ? next.delete(mood) : next.add(mood)
      return next
    })
  }, [])

  const handleClearFilters = useCallback(() => setActiveFilters(new Set()), [])

  // ── Filtrele + Sırala ────────────────────────────────────────────────
  const displayedFavs = useMemo(() => {
    let list = activeFilters.size === 0
      ? [...favs]
      : favs.filter((f) => activeFilters.has(f.mood))

    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating || b.id - a.id)
    else if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title))
    else list.sort((a, b) => b.id - a.id) // date — en yeni önce

    return list
  }, [favs, activeFilters, sort])

  // ── Detay modal ──────────────────────────────────────────────────────
  const detailFilm = useMemo(
    () => favs.find((f) => f.id === detailId) ?? null,
    [favs, detailId]
  )

  // ── Kaldır ──────────────────────────────────────────────────────────
  const handleRemove = useCallback(async (id) => {
    const film = favs.find((f) => f.id === id)
    if (!film) return
    const toastFn = FAV_STRINGS[lang]?.toastRemoved
    await toggleFav(film, film.mood)
    showToast(typeof toastFn === 'function' ? toastFn(film.title) : film.title)
  }, [favs, lang, toggleFav, showToast])

  return (
    <>
      <main className="max-w-[1100px] mx-auto px-5 md:px-12 py-10 pb-16 relative z-[1]">

        {/* ── EYEBROW ── */}
        <p className="flex items-center gap-2.5 font-elite text-[0.62rem] tracking-[0.4em] text-[#c9943a] uppercase mb-3.5 before:block before:w-7 before:h-px before:bg-[#c9943a] before:flex-shrink-0">
          {ft('eyebrow')}
        </p>

        {/* ── PAGE TITLE ── */}
        <h1
          className="font-playfair font-black leading-[1.1] text-[#f0e8d5] mb-1.5"
          style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
        >
          {ft('pageTitleMain')} <em className="italic text-[#c9943a]">{ft('pageTitleItalic')}</em>
        </h1>

        <p className="text-[0.82rem] text-[#8a7458] mb-9 border-l-2 border-[#5c4a2a] pl-3.5 leading-[1.7]">
          {ft('pageDesc')}
        </p>

        {/* ── LOADING ── */}
        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingDots />
          </div>
        ) : (
          <>
            {/* Stats */}
            <StatsRow favs={favs} />

            {/* Personalised recs from favourites */}
            <RecsFromFavs
              favs={favs}
              onToggleFav={({ action, film }) => {
                const msg = action === 'added'
                  ? `${STRINGS[lang]?.favAdded ?? ''}${film.title}`
                  : FAV_STRINGS[lang]?.toastRemoved?.(film.title) ?? film.title
                showToast(msg)
              }}
            />

            {/* Filter + Sort */}
            {favs.length > 0 && (
              <FilterBar
                favs={favs}
                activeFilters={activeFilters}
                onToggle={handleToggleFilter}
                onClear={handleClearFilters}
                sort={sort}
                onSort={setSort}
              />
            )}

            {/* Film grid */}
            <FilmGrid
              items={displayedFavs}
              onOpen={setDetailId}
              onRemove={handleRemove}
            />
          </>
        )}

        {/* ── Geri dön ── */}
        {!loading && (
          <div className="mt-12 pt-6 border-t border-[rgba(201,148,58,0.15)]">
            <Link
              to="/"
              className="
                font-elite text-[0.65rem] tracking-[0.2em] uppercase
                text-[#8a7458] no-underline
                transition-colors duration-200 hover:text-[#c9943a]
              "
            >
              ← {ft('navHome')}
            </Link>
          </div>
        )}
      </main>

      {/* ── DETAIL MODAL ── */}
      {detailId && (
        <DetailModal
          film={detailFilm}
          onClose={() => setDetailId(null)}
          onRemove={handleRemove}
        />
      )}

      <Toast visible={toast.visible} message={toast.message} />
    </>
  )
}

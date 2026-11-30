// src/components/favourites/FilmGrid.jsx
import { useLang }      from '../../context/LanguageContext'
import { useFavourites } from '../../context/FavouritesContext'
import { FAV_STRINGS }  from '../../data/i18n'
import { MOOD_META }    from '../../data/films'
import { StarRating }   from './StarRating'
import { Link }         from 'react-router-dom'

// ── Tek kart ──────────────────────────────────────────────────────────────
const FilmCardItem = ({ fav, index, onOpen, onRemove, onRate }) => {
  const meta = MOOD_META[fav.mood] ?? { emoji: '🎬', color: '#2a1a0a', light: '#5c4a2a', tag: '#1a1209' }
  const { lang } = useLang()
  const moodName = FAV_STRINGS[lang]?.moodNames?.[fav.mood] ?? fav.mood

  return (
    <article
      className="
        border border-[rgba(201,148,58,0.18)]
        bg-[rgba(240,232,213,0.025)]
        cursor-pointer overflow-hidden
        transition-all duration-[220ms]
        hover:-translate-y-[3px]
        hover:border-[rgba(201,148,58,0.5)]
        hover:shadow-[0_8px_28px_rgba(0,0,0,0.5),0_0_0_1px_rgba(201,148,58,0.12)]
        animate-fadeUp
      "
      style={{ animationDelay: `${index * 0.04}s` }}
      onClick={() => onOpen(fav.id)}
      aria-label={`${fav.title} detayını aç`}
    >
      {/* ── POSTER ── */}
      <div className="relative w-full overflow-hidden flex items-center justify-center" style={{ aspectRatio: '2/3' }}>
        {fav.poster_path ? (
          <>
            <img
              src={`https://image.tmdb.org/t/p/w342${fav.poster_path}`}
              alt={fav.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[400ms] ease-out hover:scale-[1.04]"
              loading="lazy"
            />
            {/* Gradient overlay so mood badge + remove btn stay readable */}
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to bottom, rgba(10,7,2,0.1) 40%, rgba(10,7,2,0.75) 100%)' }}
              aria-hidden="true"
            />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0 transition-transform duration-[400ms] ease-out group-hover:scale-[1.04]"
              style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.light})` }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to bottom, transparent 40%, rgba(10,7,2,0.9) 100%)' }}
              aria-hidden="true"
            />
            <span
              className="relative z-[2] text-[3.5rem] transition-transform duration-300 hover:scale-110"
              style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.8))' }}
              aria-hidden="true"
            >
              {fav.emoji || meta.emoji}
            </span>
          </>
        )}

        {/* Mood badge */}
        <div
          className="
            absolute top-2.5 left-2.5 z-[3]
            font-elite text-[0.52rem] tracking-[0.2em] uppercase
            px-2 py-1 rounded-sm border border-[rgba(255,255,255,0.15)]
            backdrop-blur-[4px]
          "
          style={{ background: meta.tag, color: meta.light }}
          aria-label={`Mood: ${moodName}`}
        >
          {meta.emoji} {moodName}
        </div>

        {/* Remove (fav) button */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(fav.id) }}
          aria-label={`${fav.title} favorilerden çıkar`}
          className="
            absolute top-2 right-2 z-[4]
            w-7 h-7 rounded-full flex items-center justify-center
            text-[0.85rem] cursor-pointer
            bg-[rgba(10,7,2,0.6)] border border-[rgba(201,148,58,0.3)]
            text-[#e88080] backdrop-blur-[4px]
            transition-all duration-200
            hover:bg-[rgba(166,61,47,0.5)] hover:border-[#a63d2f] hover:scale-[1.15]
          "
        >
          ♥
        </button>
      </div>

      {/* ── CARD BODY ── */}
      <div className="px-4 py-3.5">
        <StarRating
          rating={fav.rating}
          onRate={(r) => onRate(fav.id, r)}
          size="sm"
        />
        <h3 className="font-playfair text-[0.95rem] font-bold text-[#f0e8d5] leading-[1.25] mt-2 mb-1.5">
          {fav.title}
        </h3>
        <p className="font-elite text-[0.58rem] tracking-[0.18em] text-[#8a7458] mb-2.5">
          {fav.year}{fav.year && fav.genre ? ' · ' : ''}{fav.genre}
        </p>
        {fav.reason && (
          <p className="text-[0.72rem] text-[#e2d4b7] italic leading-[1.5] border-t border-[rgba(201,148,58,0.12)] pt-2.5">
            "{fav.reason}"
          </p>
        )}
      </div>
    </article>
  )
}

// ── Grid ─────────────────────────────────────────────────────────────────
export const FilmGrid = ({ items, onOpen, onRemove }) => {
  const { updateRating } = useFavourites()
  const { lang }         = useLang()

  if (items.length === 0) {
    const noFavs   = true
    const titleFn  = FAV_STRINGS[lang]?.emptyTitle
    const subFn    = FAV_STRINGS[lang]?.emptySub
    return (
      <div className="col-span-full text-center py-20 animate-fadeUp">
        <div className="text-[3.5rem] opacity-50 mb-4" aria-hidden="true">🎞️</div>
        <p className="font-playfair text-[1.3rem] text-[#e2d4b7] mb-2">
          {typeof titleFn === 'function' ? titleFn(noFavs) : ''}
        </p>
        <p className="text-[0.78rem] text-[#8a7458] italic leading-[1.7]">
          {typeof subFn === 'function' ? subFn(noFavs) : ''}
          {' '}
          <Link to="/" className="text-[#c9943a] border-b border-[rgba(201,148,58,0.4)] no-underline hover:text-[#f0e8d5]">
            {FAV_STRINGS[lang]?.navHome}
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div
      className="grid gap-5"
      style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}
    >
      {items.map((fav, idx) => (
        <FilmCardItem
          key={fav.id}
          fav={fav}
          index={idx}
          onOpen={onOpen}
          onRemove={onRemove}
          onRate={updateRating}
        />
      ))}
    </div>
  )
}

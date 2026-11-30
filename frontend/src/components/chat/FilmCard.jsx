// src/components/chat/FilmCard.jsx
import { useState } from 'react'
import { useFavourites } from '../../context/FavouritesContext'
import { useLang } from '../../context/LanguageContext'
import { FilmDetailModal } from '../shared/FilmDetailModal'

export const FilmCard = ({ film, moodKey, onToggleFav }) => {
  const { isFaved, toggleFav } = useFavourites()
  const { t } = useLang()
  const faved = isFaved(film.title)
  const [modalOpen, setModalOpen] = useState(false)

  const handleFav = async (e) => {
    e.stopPropagation()
    const result = await toggleFav(film, moodKey)
    onToggleFav?.(result)
  }

  return (
    <>
    <article
      onClick={() => setModalOpen(true)}
      className="
        relative flex gap-3 items-start
        bg-gradient-to-br from-[rgba(166,61,47,0.15)] to-[rgba(201,148,58,0.1)]
        border border-[rgba(166,61,47,0.4)] rounded-md p-3.5
        max-w-[88%] self-start animate-fadeUp
        cursor-pointer hover:border-[rgba(201,148,58,0.6)] transition-colors duration-200
      "
      aria-label={`Film önerisi: ${film.title}`}
    >
      {/* Mini poster */}
      {film.poster_path ? (
        <img
          src={`https://image.tmdb.org/t/p/w92${film.poster_path}`}
          alt={film.title}
          className="w-10 h-14 rounded-sm flex-shrink-0 object-cover border border-[rgba(201,148,58,0.3)]"
          loading="lazy"
        />
      ) : (
        <div
          aria-hidden="true"
          className="
            w-10 h-14 rounded-sm flex-shrink-0
            flex items-center justify-center text-xl
            bg-gradient-to-br from-[#a63d2f] to-[#5c4a2a]
            border border-[rgba(201,148,58,0.3)]
          "
        >
          {film.emoji}
        </div>
      )}

      {/* Film bilgisi */}
      <div className="flex-1 min-w-0">
        <h3 className="font-playfair text-[0.88rem] font-bold text-[#f0e8d5] leading-tight">
          {film.title}
        </h3>
        <p className="font-elite text-[0.65rem] tracking-[0.15em] text-[#8a7458] mt-0.5">
          {film.year} · {film.genre}
        </p>
        <p className="text-[0.72rem] text-[#e2d4b7] italic mt-1.5 leading-[1.5]">
          "{film.reason}"
        </p>
      </div>

      {/* Favori butonu */}
      <button
        onClick={handleFav}
        aria-label={faved ? t('favRemoveTitle') : t('favAddTitle')}
        aria-pressed={faved}
        className={`
          absolute top-2.5 right-2.5
          w-7 h-7 rounded-full flex items-center justify-center
          text-[0.85rem] cursor-pointer
          border transition-all duration-200
          backdrop-blur-sm
          ${faved
            ? 'bg-[rgba(166,61,47,0.4)] border-[#a63d2f] text-[#e88080] animate-favPop'
            : 'bg-[rgba(10,7,2,0.6)] border-[rgba(201,148,58,0.3)] text-[#8a7458] hover:bg-[rgba(166,61,47,0.45)] hover:border-[#a63d2f] hover:scale-110'
          }
        `}
      >
        {faved ? '♥' : '♡'}
      </button>
    </article>

    {modalOpen && (
      <FilmDetailModal
        film={film}
        moodKey={moodKey}
        onClose={() => setModalOpen(false)}
      />
    )}
    </>
  )
}

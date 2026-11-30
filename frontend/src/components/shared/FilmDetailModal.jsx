// src/components/shared/FilmDetailModal.jsx
// Generic film detail modal — used from chat FilmCard (and potentially elsewhere).
// Distinct from favourites/DetailModal which has rating/remove actions.
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useLang }       from '../../context/LanguageContext'
import { useFavourites } from '../../context/FavouritesContext'
import { MOOD_META }     from '../../data/films'
import { FAV_STRINGS }   from '../../data/i18n'
import { EmotionChart }  from './EmotionChart'

export const FilmDetailModal = ({ film, moodKey, onClose }) => {
  const { lang, t } = useLang()
  const { isFaved, toggleFav } = useFavourites()
  const ft = (key) => FAV_STRINGS[lang]?.[key] ?? key
  const faved = isFaved(film.title)

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const meta     = MOOD_META[moodKey] ?? { emoji: '🎬', color: '#2a1a0a', light: '#5c4a2a', tag: '#1a1209' }
  const moodName = FAV_STRINGS[lang]?.moodNames?.[moodKey] ?? moodKey

  return createPortal(
    <div
      className="
        fixed inset-0 z-[1000] flex items-center justify-center
        bg-[rgba(10,7,2,0.9)] backdrop-blur-[6px]
        animate-fadeUp
      "
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={film.title}
    >
      <div
        className="
          relative bg-[#1a1209] border border-[rgba(201,148,58,0.3)]
          max-w-[520px] w-[90%] max-h-[85vh] overflow-y-auto
        "
        style={{ borderRadius: 0 }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          aria-label="Kapat"
          className="
            absolute top-3 right-3.5 z-[5]
            w-8 h-8 rounded-full flex items-center justify-center
            bg-[rgba(10,7,2,0.7)] border border-[#5c4a2a]
            text-[#8a7458] text-[0.9rem] cursor-pointer
            transition-all duration-200
            hover:border-[#a63d2f] hover:text-[#f0e8d5]
          "
        >
          ✕
        </button>

        {/* Poster */}
        <div className="relative w-full h-[200px] flex items-center justify-center text-[5rem] overflow-hidden">
          {film.poster_path ? (
            <>
              <img
                src={`https://image.tmdb.org/t/p/w500${film.poster_path}`}
                alt={film.title}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to bottom, rgba(26,18,9,0.1), rgba(26,18,9,0.65))' }}
                aria-hidden="true"
              />
            </>
          ) : (
            <>
              <div
                className="absolute inset-0"
                style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.light})` }}
                aria-hidden="true"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to bottom, rgba(26,18,9,0.2), rgba(26,18,9,0.7))' }}
                aria-hidden="true"
              />
              <span className="relative z-[2]" aria-hidden="true">
                {film.emoji || meta.emoji}
              </span>
            </>
          )}
        </div>

        {/* Body */}
        <div className="px-7 py-6">
          {/* Mood tag */}
          {moodKey && (
            <span
              className="inline-block font-elite text-[0.58rem] tracking-[0.3em] px-3 py-1 mb-3.5 rounded-sm"
              style={{ background: meta.tag, color: meta.light }}
            >
              {meta.emoji} {moodName}
            </span>
          )}

          <h2 className="font-playfair text-[1.6rem] font-black text-[#f0e8d5] leading-[1.15] mb-1.5">
            {film.title}
          </h2>
          <p className="font-elite text-[0.62rem] tracking-[0.2em] text-[#8a7458] mb-4">
            {film.year}{film.year && film.genre ? ' · ' : ''}{film.genre}
            {film.vote_average > 0 && (
              <span className="ml-2 text-[#c9943a]">★ {film.vote_average?.toFixed(1)}</span>
            )}
          </p>

          <hr className="border-none border-t border-[rgba(201,148,58,0.18)] my-4" />

          {/* Overview */}
          {film.overview && (
            <p className="text-[0.78rem] text-[#c8bca8] leading-[1.75] mb-4">
              {film.overview}
            </p>
          )}

          {/* Emotion chart */}
          {film.emotion_vector && (
            <>
              <p className="font-elite text-[0.55rem] tracking-[0.3em] text-[#c9943a] uppercase mb-3">
                {lang === 'tr' ? 'Duygusal Profil' : 'Emotional Profile'}
              </p>
              <EmotionChart emotionVector={film.emotion_vector} size="md" />
              <hr className="border-none border-t border-[rgba(201,148,58,0.18)] mt-4 mb-4" />
            </>
          )}

          {/* Why */}
          {film.reason && (
            <>
              <p className="font-elite text-[0.55rem] tracking-[0.3em] text-[#c9943a] uppercase mb-1.5">
                {ft('detailWhy')}
              </p>
              <p className="text-[0.82rem] text-[#e2d4b7] italic leading-[1.7] mb-5">
                "{film.reason}"
              </p>
            </>
          )}

          {/* Rating */}
          {film.vote_average > 0 && (
            <p className="font-elite text-[0.55rem] tracking-[0.3em] text-[#c9943a] uppercase mb-2">
              {lang === 'tr' ? 'Puan' : 'Rating'}
              <span className="ml-2 text-[#f0e8d5] text-[0.7rem] normal-case tracking-normal">
                {film.vote_average.toFixed(1)}/10
              </span>
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-2.5 mt-4 flex-wrap">
            <button
              onClick={() => toggleFav(film, moodKey)}
              className={`
                font-elite text-[0.65rem] tracking-[0.2em] uppercase
                px-5 py-2.5 cursor-pointer transition-all duration-200
                border
                ${faved
                  ? 'bg-[rgba(166,61,47,0.3)] text-[#e88080] border-[#a63d2f]'
                  : 'bg-transparent text-[#8a7458] border-[#5c4a2a] hover:text-[#c9943a] hover:border-[#c9943a]'
                }
              `}
            >
              {faved ? `♥ ${t('favRemoveTitle')}` : `♡ ${t('favAddTitle')}`}
            </button>
            <button
              onClick={() => window.open(
                `https://www.google.com/search?q=${encodeURIComponent(film.title + ' ' + film.year + ' izle')}`,
                '_blank', 'noopener'
              )}
              className="
                font-elite text-[0.65rem] tracking-[0.2em] uppercase
                px-5 py-2.5 cursor-pointer transition-all duration-200
                border bg-[#c9943a] text-[#1a1209] border-[#c9943a]
                hover:bg-[#d4681e] hover:border-[#d4681e]
              "
            >
              {ft('btnWatch')}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

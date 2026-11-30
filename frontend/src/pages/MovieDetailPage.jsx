// src/pages/MovieDetailPage.jsx
// Displays full metadata for a single movie fetched from GET /movies/{id}.
// Preserves the existing vintage cinema visual language.

import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLang } from '../context/LanguageContext'
import { useFavourites } from '../context/FavouritesContext'
import { getMovieById } from '../services/api'
import { LoadingDots, ErrorState } from '../components/shared/States'
import { MOOD_META } from '../data/films'

const EMOTION_KEYS = ['anger', 'disgust', 'fear', 'joy', 'sadness', 'surprise']

const EmotionBar = ({ label, value }) => (
  <div className="flex items-center gap-2.5">
    <span className="font-elite text-[0.6rem] tracking-[0.2em] text-[#8a7458] w-16 uppercase shrink-0">
      {label}
    </span>
    <div className="flex-1 h-1.5 bg-[#2a1a0a] rounded-full overflow-hidden">
      <div
        className="h-full bg-[#c9943a] rounded-full transition-all duration-700"
        style={{ width: `${Math.round((value ?? 0) * 100)}%` }}
      />
    </div>
    <span className="font-elite text-[0.6rem] text-[#5c4a2a] w-8 text-right">
      {((value ?? 0) * 100).toFixed(0)}%
    </span>
  </div>
)

export const MovieDetailPage = () => {
  const { id }              = useParams()
  const { lang }            = useLang()
  const { isFaved, toggleFav } = useFavourites()

  const [movie, setMovie]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getMovieById(Number(id))
      .then(setMovie)
      .catch(() => setError(lang === 'tr' ? 'Film bulunamadı.' : 'Movie not found.'))
      .finally(() => setLoading(false))
  }, [id, lang])

  if (loading) {
    return (
      <main className="flex items-center justify-center min-h-[60vh]">
        <LoadingDots />
      </main>
    )
  }

  if (error || !movie) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <ErrorState message={error} />
        <Link
          to="/"
          className="font-elite text-[0.65rem] tracking-[0.3em] text-[#c9943a] uppercase
                     border border-[rgba(201,148,58,0.4)] px-5 py-2.5
                     hover:border-[#c9943a] transition-colors"
        >
          ← {lang === 'tr' ? 'Ana Sayfaya Dön' : 'Back to Home'}
        </Link>
      </main>
    )
  }

  // Dominant emotion (excluding neutral) for theming
  const ev = movie.emotion_vector ?? {}
  const dominant = EMOTION_KEYS.reduce(
    (best, k) => (ev[k] > (ev[best] ?? 0) ? k : best),
    'joy'
  )
  const meta   = MOOD_META[dominant] ?? { emoji: '🎬', color: '#2a1a0a', light: '#5c4a2a', tag: '#1a1209' }
  const faved  = isFaved(movie.title)

  const handleFav = async () => {
    await toggleFav(
      { title: movie.title, year: movie.year, genre: movie.genres?.join(' / '), emoji: meta.emoji, reason: '' },
      dominant
    )
  }

  return (
    <main className="relative z-[1] px-6 md:px-16 py-12 max-w-[900px] mx-auto animate-fadeUp">
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 font-elite text-[0.6rem] tracking-[0.3em]
                   text-[#8a7458] uppercase hover:text-[#c9943a] transition-colors mb-8"
      >
        ← {lang === 'tr' ? 'Ana Sayfa' : 'Home'}
      </Link>

      <div className="grid md:grid-cols-[280px_1fr] gap-10 items-start">
        {/* Poster */}
        <div
          className="w-full aspect-[2/3] rounded-sm flex items-center justify-center text-[6rem]
                     border border-[rgba(201,148,58,0.25)] overflow-hidden relative"
          style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.light})` }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, rgba(26,18,9,0.1), rgba(26,18,9,0.6))' }}
          />
          <span className="relative z-[2]">{meta.emoji}</span>
        </div>

        {/* Info */}
        <div>
          {/* Eyebrow */}
          <p className="font-elite text-[0.58rem] tracking-[0.4em] text-[#c9943a] uppercase mb-2">
            {movie.genres?.join(' · ') ?? ''}
          </p>

          {/* Title */}
          <h1
            className="font-playfair font-black text-[#f0e8d5] leading-[1.1] mb-2"
            style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}
          >
            {movie.title}
          </h1>

          {/* Meta row */}
          <p className="font-elite text-[0.65rem] tracking-[0.2em] text-[#8a7458] mb-5">
            {movie.year}
            {movie.vote_average ? ` · ⭐ ${movie.vote_average.toFixed(1)}` : ''}
          </p>

          {/* Overview */}
          {movie.overview && (
            <p className="text-[0.83rem] text-[#e2d4b7] leading-[1.9] border-l-2 border-[#5c4a2a] pl-4 mb-6">
              {movie.overview}
            </p>
          )}

          {/* Emotion profile */}
          {movie.emotion_vector && (
            <div className="mb-6">
              <p className="font-elite text-[0.55rem] tracking-[0.35em] text-[#c9943a] uppercase mb-3">
                {lang === 'tr' ? 'Duygu Profili' : 'Emotion Profile'}
              </p>
              <div className="flex flex-col gap-2">
                {EMOTION_KEYS.map((k) => (
                  <EmotionBar key={k} label={k} value={ev[k]} />
                ))}
              </div>
            </div>
          )}

          {/* Favourite button */}
          <button
            onClick={handleFav}
            aria-label={faved
              ? (lang === 'tr' ? 'Favorilerden çıkar' : 'Remove from favourites')
              : (lang === 'tr' ? 'Favorilere ekle' : 'Add to favourites')
            }
            aria-pressed={faved}
            className={`
              font-elite text-[0.65rem] tracking-[0.2em] uppercase
              px-6 py-3 border transition-all duration-200 cursor-pointer
              ${faved
                ? 'bg-[rgba(166,61,47,0.3)] border-[#a63d2f] text-[#e88080]'
                : 'bg-transparent border-[rgba(201,148,58,0.4)] text-[#8a7458] hover:border-[#c9943a] hover:text-[#c9943a]'
              }
            `}
          >
            {faved
              ? (lang === 'tr' ? '♥ Favorilerde' : '♥ In Favourites')
              : (lang === 'tr' ? '♡ Favorilere Ekle' : '♡ Add to Favourites')
            }
          </button>
        </div>
      </div>
    </main>
  )
}

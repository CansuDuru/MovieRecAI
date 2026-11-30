// src/components/favourites/RecsFromFavs.jsx
import { useState, useCallback } from 'react'
import { useLang }        from '../../context/LanguageContext'
import { FAV_STRINGS }    from '../../data/i18n'
import { FilmCard }       from '../chat/FilmCard'
import { LoadingDots }    from '../shared/States'
import { recommendByFavorites } from '../../services/api'

const EMOTION_KEYS = ['anger', 'disgust', 'fear', 'joy', 'sadness', 'surprise']
const dominantEmotion = (ev) =>
  ev ? EMOTION_KEYS.reduce((best, k) => ((ev[k] ?? 0) > (ev[best] ?? 0) ? k : best), 'joy') : 'joy'

export const RecsFromFavs = ({ favs, onToggleFav }) => {
  const { lang }              = useLang()
  const ft = (key)            => FAV_STRINGS[lang]?.[key] ?? key
  const [recs, setRecs]       = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchRecs = useCallback(async () => {
    setLoading(true)
    try {
      const titles = favs.map((f) => f.title)
      const result = await recommendByFavorites(titles, 3, lang)
      setRecs(result.recommendations ?? [])
    } catch {
      setRecs([])
    } finally {
      setLoading(false)
    }
  }, [favs, lang])

  if (favs.length === 0) return null

  return (
    <section
      className="mb-10 border border-[rgba(201,148,58,0.18)] bg-[rgba(201,148,58,0.025)] px-6 py-5"
      aria-label={ft('recTitle')}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="font-elite text-[0.55rem] tracking-[0.35em] text-[#c9943a] uppercase mb-1">
            {ft('recEyebrow')}
          </p>
          <h2 className="font-playfair text-[1.05rem] font-bold text-[#f0e8d5] leading-tight">
            {ft('recTitle')}
          </h2>
          {recs && (
            <p className="font-elite text-[0.58rem] tracking-[0.12em] text-[#5c4a2a] mt-1">
              {ft('recSub')}
            </p>
          )}
        </div>

        <button
          onClick={fetchRecs}
          disabled={loading}
          className="
            font-elite text-[0.65rem] tracking-[0.2em] uppercase
            px-5 py-2.5 flex-shrink-0
            border transition-all duration-200 cursor-pointer
            bg-[rgba(201,148,58,0.08)] border-[rgba(201,148,58,0.35)] text-[#c9943a]
            hover:enabled:bg-[rgba(201,148,58,0.18)] hover:enabled:border-[#c9943a]
            disabled:opacity-40 disabled:cursor-not-allowed
          "
        >
          {loading ? '◌' : recs ? ft('recRefresh') : ft('recBtn')}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-5 flex justify-center">
          <LoadingDots />
        </div>
      )}

      {/* Results */}
      {recs && !loading && (
        <div className="mt-5">
          {recs.length === 0 ? (
            <p className="font-elite text-[0.65rem] tracking-[0.15em] text-[#5c4a2a] italic">
              {ft('recEmpty')}
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {recs.map((film) => (
                <FilmCard
                  key={film.id}
                  film={film}
                  moodKey={dominantEmotion(film.emotion_vector)}
                  onToggleFav={onToggleFav}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

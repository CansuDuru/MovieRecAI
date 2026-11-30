// src/components/favourites/StatsRow.jsx
import { useMemo } from 'react'
import { useLang } from '../../context/LanguageContext'
import { FAV_STRINGS } from '../../data/i18n'
import { MOOD_META } from '../../data/films'

export const StatsRow = ({ favs }) => {
  const { lang } = useLang()
  const ft = (key) => FAV_STRINGS[lang]?.[key] ?? key

  const stats = useMemo(() => {
    if (!favs.length) return null
    const moodCounts = {}
    favs.forEach((f) => { moodCounts[f.mood] = (moodCounts[f.mood] || 0) + 1 })
    const topMood    = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]
    const rated      = favs.filter((f) => f.rating > 0)
    const avgRating  = rated.length
      ? (rated.reduce((s, f) => s + f.rating, 0) / rated.length).toFixed(1)
      : '—'
    const moodName   = FAV_STRINGS[lang]?.moodNames?.[topMood?.[0]] ?? topMood?.[0] ?? '—'
    const moodEmoji  = MOOD_META[topMood?.[0]]?.emoji ?? ''
    return {
      total:    favs.length,
      moods:    Object.keys(moodCounts).length,
      topMood:  topMood ? `${moodEmoji} ${moodName}` : '—',
      avgRating,
    }
  }, [favs, lang])

  if (!stats) return null

  const boxes = [
    { num: stats.total,     label: ft('statTotal')  },
    { num: stats.moods,     label: ft('statMoods')  },
    { num: stats.topMood,   label: ft('statTop')    },
    { num: `⭐ ${stats.avgRating}`, label: ft('statRating') },
  ]

  return (
    <div className="flex gap-5 mb-9 flex-wrap" role="region" aria-label="İstatistikler">
      {boxes.map(({ num, label }) => (
        <div
          key={label}
          className="
            border border-[rgba(201,148,58,0.2)]
            bg-[rgba(201,148,58,0.04)]
            px-5 py-3.5 min-w-[90px]
          "
        >
          <div className="font-playfair text-[1.8rem] font-black text-[#c9943a] leading-none">
            {num}
          </div>
          <div className="font-elite text-[0.58rem] tracking-[0.25em] text-[#8a7458] uppercase mt-1">
            {label}
          </div>
        </div>
      ))}
    </div>
  )
}

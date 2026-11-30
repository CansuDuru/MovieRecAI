// src/components/favourites/FilterBar.jsx
import { useMemo, useCallback } from 'react'
import { useLang } from '../../context/LanguageContext'
import { FAV_STRINGS } from '../../data/i18n'
import { MOOD_META } from '../../data/films'

export const FilterBar = ({ favs, activeFilters, onToggle, onClear, sort, onSort }) => {
  const { lang } = useLang()
  const ft = useCallback((key) => FAV_STRINGS[lang]?.[key] ?? key, [lang])

  // Mevcut favlarda hangi moodlar var?
  const presentMoods = useMemo(
    () => [...new Set(favs.map((f) => f.mood))].sort(),
    [favs]
  )

  const filterSummary = useMemo(() => {
    if (activeFilters.size === 0) return ft('filterAllMsg')
    const tags = [...activeFilters]
      .map((m) => {
        const emoji = MOOD_META[m]?.emoji ?? ''
        const name  = FAV_STRINGS[lang]?.moodNames?.[m] ?? m
        return `${emoji} ${name}`
      })
      .join(', ')
    const fn = FAV_STRINGS[lang]?.filterMsg
    return typeof fn === 'function' ? fn(tags) : tags
  }, [activeFilters, lang, ft])

  const SORTS = [
    { key: 'date',   label: ft('sortDate')   },
    { key: 'rating', label: ft('sortRating') },
    { key: 'title',  label: ft('sortTitle')  },
  ]

  return (
    <div className="mb-9 space-y-5">
      {/* ── MOOD FİLTRE PANELİ ── */}
      <div
        className="
          relative border border-[rgba(201,148,58,0.18)]
          bg-[rgba(240,232,213,0.02)] px-6 pt-6 pb-5
        "
      >
        {/* Floating label */}
        <span
          className="
            absolute -top-[9px] left-5
            font-elite text-[0.55rem] tracking-[0.35em]
            text-[#c9943a] bg-[#1a1209] px-2
          "
          aria-hidden="true"
        >
          {ft('filterLabel')}
        </span>

        <div className="flex flex-wrap gap-2.5 items-center">
          {/* Tümü chip */}
          <button
            onClick={onClear}
            aria-pressed={activeFilters.size === 0}
            className={`
              relative overflow-hidden flex items-center gap-1.5
              font-elite text-[0.68rem] tracking-[0.15em] lowercase
              px-4 py-2 rounded-sm border cursor-pointer
              transition-all duration-200 bg-[rgba(240,232,213,0.03)]
              ${activeFilters.size === 0
                ? 'border-[#8a7458] text-[#f0e8d5]'
                : 'border-[rgba(201,148,58,0.2)] text-[#e2d4b7] hover:border-[rgba(201,148,58,0.45)]'
              }
            `}
          >
            {ft('filterAll')}
          </button>

          {/* Mood chip'leri */}
          {presentMoods.map((mood) => {
            const meta   = MOOD_META[mood] ?? { emoji: '🎬' }
            const name   = FAV_STRINGS[lang]?.moodNames?.[mood] ?? mood
            const active = activeFilters.has(mood)
            return (
              <button
                key={mood}
                onClick={() => onToggle(mood)}
                aria-pressed={active}
                className={`
                  relative overflow-hidden flex items-center gap-1.5
                  font-elite text-[0.68rem] tracking-[0.15em] lowercase
                  px-4 py-2 rounded-sm border cursor-pointer select-none
                  transition-all duration-200 bg-[rgba(240,232,213,0.03)]
                  ${active
                    ? 'border-[#c9943a] text-[#f0e8d5] shadow-[0_0_12px_rgba(201,148,58,0.18)]'
                    : 'border-[rgba(201,148,58,0.2)] text-[#e2d4b7] hover:border-[rgba(201,148,58,0.45)]'
                  }
                `}
              >
                <span aria-hidden="true">{meta.emoji}</span>
                <span>{name}</span>
              </button>
            )
          })}

          {/* Temizle butonu */}
          {activeFilters.size > 0 && (
            <button
              onClick={onClear}
              className="
                ml-auto font-courier text-[0.7rem] text-[#8a7458]
                bg-transparent border-none cursor-pointer
                underline underline-offset-[3px]
                hover:text-[#a63d2f] transition-colors duration-200
              "
            >
              {ft('filterClear')}
            </button>
          )}
        </div>

        {/* Filter summary */}
        <p className="font-elite text-[0.62rem] tracking-[0.2em] text-[#8a7458] mt-3.5 min-h-[16px]">
          {filterSummary}
        </p>
      </div>

      {/* ── SIRALAMA + SONUÇ SAYISI ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="font-elite text-[0.65rem] tracking-[0.25em] text-[#8a7458] uppercase">
          {(() => {
            const fn = FAV_STRINGS[lang]?.resultsCount
            const filtered = activeFilters.size > 0
            const count = filtered
              ? favs.filter((f) => activeFilters.has(f.mood)).length
              : favs.length
            return typeof fn === 'function' ? fn(count, filtered) : `${count}`
          })()}
        </p>

        <div className="flex gap-1.5" role="group" aria-label="Sıralama">
          {SORTS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => onSort(key)}
              aria-pressed={sort === key}
              className={`
                font-elite text-[0.6rem] tracking-[0.15em] uppercase
                bg-transparent px-3 py-1.5 cursor-pointer transition-all duration-200
                border
                ${sort === key
                  ? 'text-[#c9943a] border-[rgba(201,148,58,0.3)]'
                  : 'text-[#8a7458] border-transparent hover:text-[#e2d4b7] hover:border-[#5c4a2a]'
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

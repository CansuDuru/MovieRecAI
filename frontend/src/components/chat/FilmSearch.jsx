// src/components/chat/FilmSearch.jsx
import { useState } from 'react'
import { useLang } from '../../context/LanguageContext'

export const FilmSearch = ({ onSearch, disabled }) => {
  const [value, setValue] = useState('')
  const { t } = useLang()

  const handleSearch = () => {
    if (!value.trim() || disabled) return
    onSearch(value.trim())
    setValue('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSearch()
  }

  return (
    <div
      className="
        mt-3.5 bg-[rgba(240,232,213,0.03)]
        border border-[rgba(201,148,58,0.18)] rounded-[4px]
        p-3 pt-3
      "
    >
      <p className="font-elite text-[0.55rem] tracking-[0.3em] text-[#c9943a] uppercase mb-2 flex items-center gap-1.5">
        <span aria-hidden="true">🎬</span>
        {t('filmSearchLabel')}
      </p>
      <div className="flex gap-2">
        <label htmlFor="film-search-input" className="sr-only">
          Film başlığı girin
        </label>
        <input
          id="film-search-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
          placeholder={t('filmSearchPlaceholder')}
          className="
            flex-1 bg-[rgba(240,232,213,0.05)]
            border border-[rgba(201,148,58,0.2)] rounded-sm
            text-[#f0e8d5] px-3 py-2
            font-courier text-[0.78rem]
            placeholder:text-[#8a7458] placeholder:italic
            outline-none transition-colors duration-200
            focus:border-[#c9943a]
            disabled:opacity-50
          "
        />
        <button
          onClick={handleSearch}
          disabled={disabled || !value.trim()}
          className="
            bg-[rgba(201,148,58,0.15)] border border-[rgba(201,148,58,0.35)]
            text-[#c9943a] px-3.5 py-2 rounded-sm
            font-elite text-[0.62rem] tracking-[0.15em]
            cursor-pointer transition-all duration-200 whitespace-nowrap
            hover:bg-[rgba(201,148,58,0.25)] hover:text-[#f0e8d5]
            disabled:opacity-40 disabled:cursor-not-allowed
          "
        >
          {t('btnAnalyze')}
        </button>
      </div>
      <p className="font-elite text-[0.55rem] tracking-[0.15em] text-[#5c4a2a] mt-2 leading-[1.6]">
        {t('filmSearchDesc')}
      </p>
    </div>
  )
}

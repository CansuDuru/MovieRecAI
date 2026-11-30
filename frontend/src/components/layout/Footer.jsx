// src/components/layout/Footer.jsx
import { useLang } from '../../context/LanguageContext'

export const Footer = () => {
  const { t } = useLang()

  const genres = t('genres') // array

  return (
    <footer className="
      border-t border-[rgba(201,148,58,0.15)]
      px-6 md:px-12 py-3.5
      flex flex-wrap justify-between items-center gap-3
      relative z-10
    ">
      <span className="font-elite text-[0.6rem] tracking-[0.3em] text-[#5c4a2a] uppercase">
        {t('tagline')}
      </span>

      <nav className="flex gap-3 flex-wrap" aria-label="Film türleri">
        {Array.isArray(genres) && genres.map((g) => (
          <button
            key={g}
            className="
              font-elite text-[0.58rem] tracking-[0.2em] text-[#8a7458]
              border border-[rgba(201,148,58,0.15)] px-2.5 py-1
              cursor-pointer transition-all duration-200 bg-transparent
              hover:border-[#c9943a] hover:text-[#c9943a]
            "
          >
            {g}
          </button>
        ))}
      </nav>
    </footer>
  )
}

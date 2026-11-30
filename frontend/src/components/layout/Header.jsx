// src/components/layout/Header.jsx
import { Link, useLocation } from 'react-router-dom'
import { useLang } from '../../context/LanguageContext'
import { useFavourites } from '../../context/FavouritesContext'
import { useTheme } from '../../context/ThemeContext'
import { LangSwitcher } from './LangSwitcher'

export const Header = () => {
  const { t } = useLang()
  const { favs } = useFavourites()
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()
  const onFavourites = pathname === '/favourites'

  return (
    <header
      className="
        relative
        border-b-[3px] border-double border-[#c9943a]
        px-6 md:px-12 py-4
        flex items-center justify-between gap-4
        z-10
      "
      style={{
        /* header::after line */
      }}
    >
      {/* after-line decoration */}
      <span
        aria-hidden="true"
        className="absolute bottom-[-7px] left-0 right-0 h-px bg-[#5c4a2a] pointer-events-none"
      />

      {/* Logo */}
      <Link to="/" className="flex flex-col leading-none no-underline flex-shrink-0">
        <span className="font-playfair text-[1.8rem] md:text-[2rem] font-black tracking-[0.08em] text-[#f0e8d5] uppercase">
          MoodReel
        </span>
        <span className="font-elite text-[0.6rem] text-[#c9943a] tracking-[0.35em] uppercase mt-0.5">
          {t('logoSub')}
        </span>
      </Link>

      {/* Center stamp — tablet+ */}
      <div className="hidden md:block text-right font-elite text-[0.7rem] text-[#8a7458] tracking-[0.15em] leading-[1.7] flex-1">
        <span>{t('headerStamp')}</span>
        <br />
        <span className="text-[#a63d2f] text-[0.6rem]">{t('aiActive')}</span>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          onClick={toggle}
          aria-label="Tema değiştir"
          className="
            font-elite text-[0.7rem] tracking-[0.1em]
            w-8 h-8 flex items-center justify-center
            border border-[rgba(201,148,58,0.2)] rounded-sm
            text-[#8a7458] transition-all duration-200
            hover:border-[rgba(201,148,58,0.5)] hover:text-[#c9943a]
          "
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <LangSwitcher />

        {onFavourites ? (
          <Link
            to="/"
            className="
              font-elite text-[0.65rem] tracking-[0.2em] uppercase
              text-[#8a7458] border border-[rgba(201,148,58,0.2)]
              px-4 py-2 rounded-sm no-underline
              transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap
              hover:border-[rgba(201,148,58,0.5)] hover:text-[#f0e8d5]
            "
          >
            {t('navHome')}
          </Link>
        ) : (
          <Link
            to="/favourites"
            className="
              font-elite text-[0.65rem] tracking-[0.2em] uppercase
              text-[#8a7458] border border-[rgba(201,148,58,0.2)]
              px-4 py-2 rounded-sm no-underline
              transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap
              hover:border-[rgba(201,148,58,0.5)] hover:text-[#f0e8d5]
            "
          >
            ♥ {t('favLink')}
            {favs.length > 0 && (
              <span className="text-[#a63d2f]">({favs.length})</span>
            )}
          </Link>
        )}
      </div>
    </header>
  )
}

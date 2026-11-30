// src/components/layout/LangSwitcher.jsx
import { useLang } from '../../context/LanguageContext'

export const LangSwitcher = () => {
  const { lang, setLang } = useLang()

  return (
    <div
      className="flex items-center border border-[rgba(201,148,58,0.25)] rounded-sm overflow-hidden flex-shrink-0"
      role="group"
      aria-label="Dil seçici"
    >
      {['tr', 'en'].map((code, i) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`
            relative font-elite text-[0.6rem] tracking-[0.18em] uppercase
            px-3 py-1.5 border-none cursor-pointer transition-all duration-200
            ${i > 0 ? 'before:content-[""] before:absolute before:left-0 before:top-[20%] before:bottom-[20%] before:w-px before:bg-[rgba(201,148,58,0.2)]' : ''}
            ${lang === code
              ? 'bg-[rgba(201,148,58,0.12)] text-[#c9943a]'
              : 'bg-transparent text-[#8a7458] hover:text-[#e2d4b7] hover:bg-[rgba(201,148,58,0.06)]'
            }
          `}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

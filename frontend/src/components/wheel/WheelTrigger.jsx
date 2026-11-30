// src/components/wheel/WheelTrigger.jsx
import { useLang } from '../../context/LanguageContext'

export const WheelTrigger = ({ onClick }) => {
  const { t } = useLang()

  return (
    <button
      onClick={onClick}
      aria-label={t('wheelTriggerLabel')}
      className="
        fixed right-0 top-1/2 -translate-y-1/2 z-20
        w-[38px] flex flex-col items-center
        bg-transparent border-none p-0 cursor-pointer
        group
      "
    >
      <div
        className="
          relative w-[38px] flex flex-col items-center justify-center gap-2
          py-3.5
          border-l border-t border-b
          border-l-[rgba(201,148,58,0.25)]
          border-t-[rgba(201,148,58,0.15)]
          border-b-[rgba(201,148,58,0.15)]
          transition-all duration-300
          group-hover:border-l-[rgba(201,148,58,0.6)]
          group-hover:shadow-[-4px_0_24px_rgba(201,148,58,0.25)]
        "
        style={{
          background: 'linear-gradient(180deg, #1e1408 0%, #241a0c 40%, #1e1408 100%)',
          animation: 'pulseGlow 3s infinite',
        }}
      >
        {/* Edge glow line */}
        <span
          aria-hidden="true"
          className="
            absolute left-[-1px] top-[15%] bottom-[15%] w-[2px]
            opacity-70 group-hover:opacity-100 transition-opacity duration-300
          "
          style={{
            background: 'linear-gradient(180deg, transparent, #c9943a 40%, #d4681e 60%, transparent)',
          }}
        />

        {/* Top dot */}
        <span
          aria-hidden="true"
          className="
            w-1 h-1 rounded-full flex-shrink-0 relative z-[1]
            bg-[rgba(201,148,58,0.35)] transition-all duration-300
            group-hover:bg-[#c9943a] group-hover:shadow-[0_0_6px_rgba(201,148,58,0.6)]
          "
        />

        {/* Film reel SVG — orijinal path */}
        <svg
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 relative z-[1] flex-shrink-0"
          style={{
            fill: '#c9943a',
            filter: 'drop-shadow(0 0 4px rgba(201,148,58,0.5))',
            transition: 'transform 0.7s cubic-bezier(0.34,1.2,0.64,1), fill 0.3s, filter 0.3s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'rotate(72deg)'
            e.currentTarget.style.fill = '#f0e8d5'
            e.currentTarget.style.filter = 'drop-shadow(0 0 8px rgba(201,148,58,0.9))'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'rotate(0deg)'
            e.currentTarget.style.fill = '#c9943a'
            e.currentTarget.style.filter = 'drop-shadow(0 0 4px rgba(201,148,58,0.5))'
          }}
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 2a8 8 0 0 1 7.32 4.74L15.6 10.5A4 4 0 0 0 12 8V4zm-2.6 6.5L5.68 8.74A8 8 0 0 1 12 4v4a4 4 0 0 0-2.6 2.5zM4 12a8 8 0 0 1 .74-3.32l3.76 1.72A4 4 0 0 0 8 12H4zm.74 3.32A8 8 0 0 1 4 12h4a4 4 0 0 0 .5 1.6l-3.76 1.72zM12 20a8 8 0 0 1-7.32-4.74l3.72-1.76A4 4 0 0 0 12 16v4zm2.6-6.5 3.72 1.76A8 8 0 0 1 12 20v-4a4 4 0 0 0 2.6-2.5zm3.66-4.82A8 8 0 0 1 20 12h-4a4 4 0 0 0-.5-1.6l3.76-1.72zM12 14a2 2 0 1 1 2-2 2 2 0 0 1-2 2z"/>
        </svg>

        {/* Label — dikey yazı */}
        <span
          className="
            font-elite text-[0.42rem] tracking-[0.22em] text-[#8a7458] uppercase
            relative z-[1] transition-colors duration-300
            group-hover:text-[#c9943a]
          "
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', lineHeight: 1 }}
        >
          {t('wheelTriggerLabel')}
        </span>

        {/* Bottom dot */}
        <span
          aria-hidden="true"
          className="
            w-1 h-1 rounded-full flex-shrink-0 relative z-[1]
            bg-[rgba(201,148,58,0.35)] transition-all duration-300
            group-hover:bg-[#c9943a] group-hover:shadow-[0_0_6px_rgba(201,148,58,0.6)]
          "
        />
      </div>
    </button>
  )
}

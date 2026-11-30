// src/components/mood/MoodCard.jsx
import { MOOD_GLOW } from '../../data/films'
import { useLang } from '../../context/LanguageContext'

export const MoodCard = ({ moodKey, emoji, isActive, badge, isDisabled, onClick }) => {
  const { moodName } = useLang()
  const glow = MOOD_GLOW[moodKey]

  const activeStyle = isActive && glow
    ? {
        boxShadow: `0 0 18px ${glow.glow}, 0 0 36px ${glow.glow.replace(/[\d.]+\)$/, '0.25)')}`,
        borderColor: glow.ring,
      }
    : {}

  return (
    <button
      onClick={onClick}
      aria-pressed={isActive}
      aria-label={`${moodName(moodKey)} modunu seç`}
      disabled={isDisabled}
      style={activeStyle}
      className={`
        relative overflow-hidden
        bg-[rgba(240,232,213,0.04)]
        border rounded-[4px] p-3.5 text-center
        transition-all duration-200
        flex flex-col items-center gap-1.5
        w-full
        ${isDisabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
        ${isActive
          ? 'border-[#c9943a]'
          : isDisabled ? 'border-[rgba(201,148,58,0.1)]' : 'border-[rgba(201,148,58,0.2)] hover:border-[rgba(201,148,58,0.45)]'
        }
      `}
    >
      {/* Hover/active overlay */}
      <span
        aria-hidden="true"
        className={`
          absolute inset-0 bg-[#c9943a] pointer-events-none
          transition-opacity duration-200
          ${isActive ? 'opacity-[0.12]' : 'opacity-0 group-hover:opacity-[0.06]'}
        `}
      />
      {/* Selection order badge */}
      {badge !== null && badge !== undefined && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#c9943a] text-[#1a1209] font-elite text-[0.5rem] flex items-center justify-center z-10 font-bold"
        >
          {badge}
        </span>
      )}

      <span
        className="text-[1.6rem] block relative z-10"
        style={{ filter: 'grayscale(0.2)' }}
        aria-hidden="true"
      >
        {emoji}
      </span>
      <span className="font-elite text-[0.6rem] tracking-[0.15em] text-[#e2d4b7] lowercase relative z-10">
        {moodName(moodKey)}
      </span>
    </button>
  )
}

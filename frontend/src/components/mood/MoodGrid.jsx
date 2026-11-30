// src/components/mood/MoodGrid.jsx
import { MoodCard } from './MoodCard'
import { MOOD_EMOJIS } from '../../data/i18n'
import { useLang } from '../../context/LanguageContext'

const MOODS = Object.keys(MOOD_EMOJIS)
const MAX_MOODS = 2

export const MoodGrid = ({ selectedMoods, onSelect }) => {
  const { t, moodName } = useLang()

  const handleClick = (moodKey) => {
    const idx = selectedMoods.findIndex((m) => m.name === moodKey)
    if (idx >= 0) {
      onSelect(selectedMoods.filter((_, i) => i !== idx))
    } else if (selectedMoods.length < MAX_MOODS) {
      onSelect([...selectedMoods, { name: moodKey, emoji: MOOD_EMOJIS[moodKey] }])
    }
  }

  return (
    <section aria-label="Mood seçim ızgarası">
      <p className="font-elite text-[0.65rem] tracking-[0.3em] text-[#8a7458] uppercase mb-4">
        {t('moodLabel')}
      </p>

      <div className="grid grid-cols-3 gap-2.5 mb-7">
        {MOODS.map((key) => {
          const idx = selectedMoods.findIndex((m) => m.name === key)
          const isActive = idx >= 0
          const isDisabled = !isActive && selectedMoods.length >= MAX_MOODS
          return (
            <MoodCard
              key={key}
              moodKey={key}
              emoji={MOOD_EMOJIS[key]}
              isActive={isActive}
              badge={null}
              isDisabled={isDisabled}
              onClick={() => !isDisabled && handleClick(key)}
            />
          )
        })}
      </div>

      {/* Seçilen mood göstergesi */}
      {selectedMoods.length > 0 && (
        <div
          className="flex items-center gap-2 px-4 py-2.5 bg-[rgba(201,148,58,0.08)] border border-[rgba(201,148,58,0.2)] rounded-[4px] mb-4 animate-fadeUp flex-wrap"
          role="status"
          aria-live="polite"
        >
          <span className="font-elite text-[0.6rem] tracking-widest text-[#8a7458] uppercase flex-shrink-0">
            {t('selectedMoodLabel')}
          </span>
          {selectedMoods.map((m, i) => (
            <span key={m.name} className="flex items-center gap-1">
              {i > 0 && <span className="font-elite text-[0.55rem] text-[#5c4a2a]">+</span>}
              <span aria-hidden="true">{m.emoji}</span>
              <span className="font-elite text-[0.6rem] tracking-widest text-[#f0e8d5] uppercase">
                {moodName(m.name)}
              </span>
            </span>
          ))}
          {selectedMoods.length < MAX_MOODS && (
            <span className="font-elite text-[0.52rem] tracking-wider text-[#5c4a2a] ml-auto">
              +{MAX_MOODS - selectedMoods.length} more
            </span>
          )}
        </div>
      )}
    </section>
  )
}

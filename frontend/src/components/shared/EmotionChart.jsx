// src/components/shared/EmotionChart.jsx
import { useLang } from '../../context/LanguageContext'

const EMOTION_COLORS = {
  anger:    { bar: '#a63d2f', glow: 'rgba(166,61,47,0.4)' },
  disgust:  { bar: '#5c7a3e', glow: 'rgba(92,122,62,0.4)' },
  fear:     { bar: '#7b5ea7', glow: 'rgba(123,94,167,0.4)' },
  joy:      { bar: '#c9943a', glow: 'rgba(201,148,58,0.4)' },
  sadness:  { bar: '#3a6b9a', glow: 'rgba(58,107,154,0.4)' },
  surprise: { bar: '#d4681e', glow: 'rgba(212,104,30,0.4)' },
}

const EMOTIONS = Object.keys(EMOTION_COLORS)

export const EmotionChart = ({ emotionVector, size = 'md' }) => {
  const { moodName } = useLang()

  if (!emotionVector) return null

  const maxVal = Math.max(...EMOTIONS.map((k) => emotionVector[k] ?? 0), 0.01)
  const barH   = size === 'sm' ? 32 : 44

  return (
    <div
      className="flex items-end gap-[5px]"
      role="img"
      aria-label="Duygusal profil grafiği"
    >
      {EMOTIONS.map((key) => {
        const val     = emotionVector[key] ?? 0
        const pct     = val / maxVal
        const height  = Math.max(Math.round(pct * barH), 2)
        const col     = EMOTION_COLORS[key]
        const opacity = val < 0.05 ? 0.2 : 0.85 + pct * 0.15

        return (
          <div key={key} className="flex flex-col items-center gap-1" style={{ width: size === 'sm' ? 26 : 32 }}>
            {/* Value label — always visible */}
            <span
              className="font-elite leading-none"
              style={{ fontSize: '0.42rem', color: val >= 0.05 ? col.bar : '#5c4a2a', opacity: val >= 0.05 ? 0.9 : 0.5 }}
            >
              {Math.round(val * 100)}%
            </span>

            {/* Bar */}
            <div
              className="w-full rounded-[2px] transition-all duration-500"
              style={{
                height,
                background: col.bar,
                opacity,
                boxShadow: val >= 0.15 ? `0 0 6px ${col.glow}` : 'none',
              }}
              title={`${moodName(key)}: ${Math.round(val * 100)}%`}
            />

            {/* Label */}
            <span
              className="font-elite text-center leading-tight"
              style={{
                fontSize: '0.4rem',
                letterSpacing: '0.05em',
                color: val >= 0.1 ? col.bar : '#5c4a2a',
                width: '100%',
                textAlign: 'center',
              }}
            >
              {moodName(key).slice(0, 3)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

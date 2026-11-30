// src/components/chat/ChatBubble.jsx
import { FilmCard } from './FilmCard'
import { LoadingDots } from '../shared/States'

export const TypingIndicator = () => (
  <div
    className="
      relative self-start
      bg-[rgba(201,148,58,0.08)] border border-[rgba(201,148,58,0.2)]
      rounded-[0_8px_8px_8px] text-[#e2d4b7] max-w-[82%]
      before:content-['REEL']
      before:absolute before:-top-[9px] before:left-3
      before:font-elite before:text-[0.5rem] before:tracking-[0.25em]
      before:text-[#c9943a] before:bg-[#1a1209] before:px-1
    "
    aria-label="Yazıyor..."
    role="status"
  >
    <LoadingDots />
  </div>
)

export const ChatBubble = ({ message, onToggleFav }) => {
  const isBot  = message.type === 'bot'
  const isFilm = message.contentType === 'filmCard'

  if (isFilm) {
    return (
      <FilmCard
        film={message.content.film}
        moodKey={message.content.moodKey}
        onToggleFav={onToggleFav}
      />
    )
  }

  return (
    <div
      className={`
        relative max-w-[82%] px-4 py-3 text-[0.82rem] leading-[1.65]
        animate-fadeUp
        ${isBot
          ? `self-start
             bg-[rgba(201,148,58,0.08)] border border-[rgba(201,148,58,0.2)]
             rounded-[0_8px_8px_8px] text-[#e2d4b7]
             before:content-['REEL']
             before:absolute before:-top-[9px] before:left-3
             before:font-elite before:text-[0.5rem] before:tracking-[0.25em]
             before:text-[#c9943a] before:bg-[#1a1209] before:px-1`
          : `self-end
             bg-[rgba(240,232,213,0.07)] border border-[rgba(240,232,213,0.12)]
             rounded-[8px_0_8px_8px] text-[#f0e8d5]`
        }
      `}
    >
      {message.content}
    </div>
  )
}

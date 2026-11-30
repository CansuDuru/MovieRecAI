// src/components/chat/ChatPanel.jsx
import { useRef, useEffect } from 'react'
import { useLang }      from '../../context/LanguageContext'
import { ChatWindow }   from './ChatWindow'
import { ChatInput }    from './ChatInput'
import { FilmSearch }   from './FilmSearch'

export const ChatPanel = ({
  messages,
  isTyping,
  onSendMessage,
  onSearchFilm,
  onToggleFav,
  onFocusRef,
}) => {
  const { t }    = useLang()
  const inputRef = useRef(null)

  // parent'tan focus tetiklenebilmesi için ref callback'i kaydet
  useEffect(() => {
    if (onFocusRef) {
      onFocusRef.current = () => inputRef.current?.focus()
    }
  }, [onFocusRef])

  return (
    <section
      className="h-full flex flex-col px-6 md:px-12 pt-12 pb-6"
      aria-label="Sohbet paneli"
    >
      {/* Chat header */}
      <div className="flex items-center gap-3.5 mb-4 pb-4 border-b border-[rgba(201,148,58,0.2)]">
        <div
          className="relative w-11 h-11 rounded-full flex-shrink-0 flex items-center justify-center text-xl bg-[#5c4a2a] border-2 border-[#c9943a]"
          aria-hidden="true"
        >
          🎬
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#5a9e5a] border-2 border-[#1a1209]" aria-label="Çevrimiçi" />
        </div>
        <div>
          <p className="font-playfair text-base font-bold text-[#f0e8d5]">{t('chatName')}</p>
          <p className="font-elite text-[0.62rem] tracking-[0.2em] text-[#8a7458]">{t('chatStatus')}</p>
        </div>
      </div>

      {/* Message window */}
      <ChatWindow messages={messages} isTyping={isTyping} onToggleFav={onToggleFav} />

      {/* Chat input – ref forwarded to <input> for external focus trigger */}
      <ChatInput ref={inputRef} onSend={onSendMessage} disabled={isTyping} />

      {/* Divider */}
      <div aria-hidden="true" className="my-4 border-t border-[rgba(201,148,58,0.12)]" />

      {/* Film search */}
      <FilmSearch onSearch={onSearchFilm} disabled={isTyping} />
    </section>
  )
}

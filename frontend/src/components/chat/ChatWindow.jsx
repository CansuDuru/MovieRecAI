// src/components/chat/ChatWindow.jsx
import { useEffect, useRef } from 'react'
import { ChatBubble, TypingIndicator } from './ChatBubble'

export const ChatWindow = ({ messages, isTyping, onToggleFav }) => {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  return (
    <div
      className="
        flex flex-col gap-4 overflow-y-auto pr-2 mb-5
        flex-1 min-h-0
        [scrollbar-width:thin] [scrollbar-color:var(--mid)_transparent]
      "
      role="log"
      aria-label="Sohbet geçmişi"
      aria-live="polite"
    >
      {messages.map((msg) => (
        <ChatBubble key={msg.id} message={msg} onToggleFav={onToggleFav} />
      ))}

      {isTyping && <TypingIndicator />}

      <div ref={bottomRef} aria-hidden="true" />
    </div>
  )
}

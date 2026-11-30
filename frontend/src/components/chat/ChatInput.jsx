// src/components/chat/ChatInput.jsx
import { useState, forwardRef } from 'react'
import { useLang } from '../../context/LanguageContext'

export const ChatInput = forwardRef(({ onSend, disabled }, ref) => {
  const [value, setValue] = useState('')
  const { t } = useLang()

  const handleSubmit = () => {
    if (!value.trim() || disabled) return
    onSend(value.trim())
    setValue('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex gap-2.5">
      <label htmlFor="chat-input" className="sr-only">
        Mesajınızı yazın
      </label>
      <input
        ref={ref}
        id="chat-input"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKey}
        disabled={disabled}
        placeholder={t('chatPlaceholder')}
        className="
          flex-1 bg-[rgba(240,232,213,0.05)]
          border border-[rgba(201,148,58,0.25)] rounded-[3px]
          text-[#f0e8d5] px-4 py-3
          font-courier text-[0.82rem]
          placeholder:text-[#8a7458] placeholder:italic
          outline-none transition-colors duration-200
          focus:border-[#c9943a]
          disabled:opacity-50
        "
        aria-label="Mesajınızı yazın"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        aria-label="Gönder"
        className="
          bg-[#a63d2f] border-none text-[#f0e8d5]
          px-4 py-3 rounded-[3px] cursor-pointer text-base
          transition-all duration-200
          hover:bg-[#d4681e] hover:scale-105
          disabled:opacity-40 disabled:cursor-not-allowed
        "
      >
        ➤
      </button>
    </div>
  )
})

ChatInput.displayName = 'ChatInput'

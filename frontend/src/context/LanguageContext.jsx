// src/context/LanguageContext.jsx
import { createContext, useContext, useState, useCallback } from 'react'
import { STRINGS } from '../data/i18n'

const LanguageContext = createContext(null)

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(
    () => localStorage.getItem('moodreelLang') || 'tr'
  )

  const setLang = useCallback((newLang) => {
    setLangState(newLang)
    localStorage.setItem('moodreelLang', newLang)
    document.documentElement.lang = newLang
  }, [])

  const t = useCallback(
    (key) => STRINGS[lang]?.[key] ?? key,
    [lang]
  )

  const moodName = useCallback(
    (moodKey) => STRINGS[lang]?.moodNames?.[moodKey] ?? moodKey,
    [lang]
  )

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, moodName }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLang = () => {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used within LanguageProvider')
  return ctx
}

// src/hooks/useChat.js
import { useState, useCallback, useRef, useEffect } from 'react'
import { useLang } from '../context/LanguageContext'
import { STRINGS, MOOD_EMOJIS } from '../data/i18n'
import {
  getFilmsByVector,
  getFilmByMood,
  sendChatMessage,
  analyzeFilmWithAI,
} from '../services/api'

let msgIdCounter = 0
const newId = () => ++msgIdCounter

export const useChat = () => {
  const { lang, moodName } = useLang()

  // Per-mood seen film IDs — resets on page refresh, persists within session
  const seenByMood = useRef(new Map())

  const _excludeIds = (moodKey) => [...(seenByMood.current.get(moodKey) ?? [])]

  const _trackSeen = (moodKey, films) => {
    const set = seenByMood.current.get(moodKey) ?? new Set()
    films.forEach((f) => { if (f?.id) set.add(f.id) })
    seenByMood.current.set(moodKey, set)
  }

  const [messages, setMessages] = useState(() => [
    {
      id: newId(),
      type: 'bot',
      content: STRINGS['tr']?.welcomeMsg ?? '',
      contentType: 'text',
    },
  ])
  const [isTyping, setIsTyping] = useState(false)

  const resetWelcome = useCallback((newLang) => {
    setMessages([
      {
        id: newId(),
        type: 'bot',
        content: STRINGS[newLang]?.welcomeMsg ?? '',
        contentType: 'text',
      },
    ])
  }, [])

  const prevLangRef = useRef(lang)
  useEffect(() => {
    if (prevLangRef.current === lang) return
    prevLangRef.current = lang
    resetWelcome(lang)
  }, [lang, resetWelcome])

  const addBotMsg = useCallback((content, contentType = 'text', delayMs = 0) => {
    return new Promise((resolve) => {
      setIsTyping(true)
      setTimeout(() => {
        setIsTyping(false)
        setMessages((prev) => [
          ...prev,
          { id: newId(), type: 'bot', content, contentType },
        ])
        resolve()
      }, 900 + delayMs)
    })
  }, [])

  const addUserMsg = useCallback((content) => {
    setMessages((prev) => [
      ...prev,
      { id: newId(), type: 'user', content, contentType: 'text' },
    ])
  }, [])

  const addFilmCard = useCallback((film, moodKey, delayMs = 0) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: newId(),
            type: 'bot',
            content: { film, moodKey },
            contentType: 'filmCard',
          },
        ])
        resolve()
      }, delayMs)
    })
  }, [])

  // ─── Mood seçiminden film öner — moods is an array of { name, emoji } ──
  const sendMoodRecommendation = useCallback(
    async (moods) => {
      if (!moods || moods.length === 0) {
        await addBotMsg(STRINGS[lang]?.botNoMood)
        return
      }
      const moodLabels = moods.map((m) => moodName(m.name)).join(' + ')
      await addBotMsg(STRINGS[lang]?.recommendMsg?.(moodLabels) ?? '')
      try {
        const weight = 1 / moods.length
        const vector = { anger: 0, disgust: 0, fear: 0, joy: 0, neutral: 0, sadness: 0, surprise: 0 }
        moods.forEach((m) => { vector[m.name] = weight })
        const excludeIds = [...new Set(moods.flatMap((m) => _excludeIds(m.name)))]
        const films = await getFilmsByVector(vector, lang, 3, excludeIds)
        if (!films.length) throw new Error('empty')
        moods.forEach((m) => _trackSeen(m.name, films))
        for (let i = 0; i < films.length; i++) {
          await addFilmCard(films[i], moods[0].name, i === 0 ? 500 : 300)
        }
      } catch {
        await addBotMsg(STRINGS[lang]?.analysisFailMsg)
      }
    },
    [lang, moodName, addBotMsg, addFilmCard]
  )

  // ─── Serbest metin → chatbot backend → film öner ──────────────────────
  const sendTextMessage = useCallback(
    async (text) => {
      if (!text.trim()) return
      addUserMsg(text)

      const history = messages
        .filter((m) => m.contentType === 'text')
        .slice(-6)
        .map((m) => ({ role: m.type === 'user' ? 'user' : 'assistant', content: m.content }))

      // Flatten all seen IDs across every mood for chat exclusion
      const allSeenIds = [...seenByMood.current.values()]
        .flatMap((s) => [...s])

      const result = await sendChatMessage(text, history, lang, allSeenIds)

      if (result.mode === 0 || !result.recommendations?.length) {
        // Conversational reply or fallback
        const reply = result.reply ?? STRINGS[lang]?.botUnknown
        await addBotMsg(reply)
      } else {
        // Film recommendations returned
        if (result.reply) await addBotMsg(result.reply)
        const moodKey = result.mood_key ?? 'joy'
        _trackSeen(moodKey, result.recommendations)
        for (let i = 0; i < result.recommendations.length; i++) {
          await addFilmCard(result.recommendations[i], moodKey, i === 0 ? 500 : 300)
        }
      }
    },
    [lang, messages, addUserMsg, addBotMsg, addFilmCard]
  )

  // ─── Film başlığı gir → AI mood analizi → öneri ─────────────────────────
  const searchFilmByTitle = useCallback(
    async (title) => {
      if (!title.trim()) return
      addUserMsg(`🎬 ${title}`)
      await addBotMsg(STRINGS[lang]?.filmAnalyzeMsg?.(title) ?? '')
      try {
        const aiMood  = await analyzeFilmWithAI(title)
        const locMood = moodName(aiMood)
        const emoji   = MOOD_EMOJIS[aiMood]
        await addBotMsg(
          STRINGS[lang]?.analysisDoneMsg?.(title, emoji, locMood) ?? '',
          'text',
          400
        )
        const film = await getFilmByMood(aiMood, lang, _excludeIds(aiMood))
        _trackSeen(aiMood, [film])
        await addFilmCard(film, aiMood, 800)
      } catch (err) {
        const isNotFound = err?.response?.status === 404 &&
          err?.response?.data?.detail === 'movie_not_found'
        await addBotMsg(
          isNotFound
            ? (STRINGS[lang]?.filmNotFoundMsg?.(title) ?? STRINGS[lang]?.analysisFailMsg)
            : STRINGS[lang]?.analysisFailMsg
        )
      }
    },
    [lang, moodName, addUserMsg, addBotMsg, addFilmCard]
  )


  // ─── Wheel sonucu → chat'e ekle (film modal'dan geliyor, yeniden fetch yok) ──
  const addWheelResult = useCallback(
    async (moodKey, film) => {
      const emoji   = MOOD_EMOJIS[moodKey]
      const locMood = moodName(moodKey)
      await addBotMsg(STRINGS[lang]?.wheelMsg?.(emoji, locMood) ?? '', 'text', 600)
      _trackSeen(moodKey, [film])
      await addFilmCard(film, moodKey, 1500)
    },
    [lang, moodName, addBotMsg, addFilmCard]
  )

  return {
    messages,
    isTyping,
    resetWelcome,
    sendMoodRecommendation,
    sendTextMessage,
    searchFilmByTitle,
    addWheelResult,
  }
}

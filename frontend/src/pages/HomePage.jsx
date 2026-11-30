// src/pages/HomePage.jsx
import { useState, useRef, useCallback } from 'react'
import { useLang }        from '../context/LanguageContext'
import { useChatContext } from '../context/ChatContext'
import { useToast }       from '../hooks/useToast'
import { MoodGrid }       from '../components/mood/MoodGrid'
import { ChatPanel }      from '../components/chat/ChatPanel'
import { WheelTrigger }   from '../components/wheel/WheelTrigger'
import { WheelModal }     from '../components/wheel/WheelModal'
import { Toast }          from '../components/shared/Toast'
import { PrimaryButton, GhostButton } from '../components/shared/Button'

export const HomePage = () => {
  const { t }                  = useLang()
  const { toast, showToast }   = useToast()
  const focusChatRef             = useRef(null)
  const [wheelOpen, setWheelOpen]         = useState(false)
  const [selectedMoods, setSelectedMoods] = useState([])

  const {
    messages,
    isTyping,
    sendMoodRecommendation,
    sendTextMessage,
    searchFilmByTitle,
    addWheelResult,
  } = useChatContext()


  const handleFindFilm = useCallback(() => {
    sendMoodRecommendation(selectedMoods)
  }, [selectedMoods, sendMoodRecommendation])

  const handleFocusChat = useCallback(() => {
    focusChatRef.current?.()
    document.querySelector('#chat-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const handleToggleFav = useCallback(({ action, film }) => {
    const msg = action === 'added'
      ? `${t('favAdded')}${film.title}`
      : `${t('favRemoved')}${film.title}`
    showToast(msg)
  }, [t, showToast])

  const handleWheelResult = useCallback((moodKey, film) => {
    addWheelResult(moodKey, film)
  }, [addWheelResult])

  return (
    <>
      {/* ── HERO ────────────────────────────────────────────────────── */}
      <main
        className="hero-grid grid grid-cols-[1fr_1px_1fr] min-h-[calc(100vh-70px)] relative z-[1]"
        aria-label="Ana içerik"
      >
        {/* ── LEFT PANEL ─────────────────────────────────────────────── */}
        <section
          className="relative overflow-hidden px-6 md:px-12 py-14 flex flex-col justify-center transition-all duration-700"
          aria-label="Mood seçim paneli"
        >
          {/* Decorative bg glow */}
          <div
            aria-hidden="true"
            className="absolute -top-10 -left-10 w-[300px] h-[300px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(201,148,58,0.06) 0%, transparent 70%)' }}
          />

          {/* Decorative letter */}
          <span
            aria-hidden="true"
            className="
              absolute top-[-20px] left-[-20px]
              font-playfair text-[14rem] font-black leading-none
              select-none pointer-events-none
              text-[rgba(201,148,58,0.04)]
            "
          >
            M
          </span>

          {/* Eyebrow */}
          <p className="eyebrow-line flex items-center gap-3 font-elite text-[0.65rem] tracking-[0.4em] text-[#c9943a] uppercase mb-5">
            {t('eyebrow')}
          </p>

          {/* H1 */}
          <h1
            className="font-playfair font-black leading-[1.1] text-[#f0e8d5] mb-2"
            style={{ fontSize: 'clamp(2.4rem, 4vw, 3.6rem)' }}
          >
            {t('heroH1Parts')[0]}
            <br />
            <em className="not-italic text-[#c9943a]">{t('heroH1Parts')[1]}</em>
            {t('heroH1Parts')[2] && <><br />{t('heroH1Parts')[2]}</>}
          </h1>

          {/* Description */}
          <p className="text-[0.85rem] text-[#8a7458] leading-[1.8] max-w-[380px] my-5 border-l-2 border-[#5c4a2a] pl-4">
            {t('heroDesc')}
          </p>

          {/* Mood grid */}
          <MoodGrid selectedMoods={selectedMoods} onSelect={setSelectedMoods} />

          {/* CTA row */}
          <div className="flex items-center gap-5 flex-wrap">
            <PrimaryButton
              onClick={handleFindFilm}
              disabled={isTyping || selectedMoods.length === 0}
              aria-label={t('btnRecommend')}
            >
              {t('btnRecommend')}
            </PrimaryButton>

            <span className="font-elite text-[0.7rem] text-[#8a7458] tracking-[0.2em]">
              {t('orText')}
            </span>

            <GhostButton onClick={handleFocusChat}>
              {t('btnChat')}
            </GhostButton>
          </div>
        </section>

        {/* ── DIVIDER ──────────────────────────────────────────────────── */}
        <div
          aria-hidden="true"
          className="hero-divider opacity-40"
          style={{
            background: 'linear-gradient(to bottom, transparent, #c9943a 20%, #c9943a 80%, transparent)',
          }}
        />

        {/* ── RIGHT PANEL (Chat) ────────────────────────────────────────── */}
        <section
          id="chat-section"
          aria-label="Sohbet asistanı"
          className="h-[calc(100vh-70px)] sticky top-[70px] overflow-hidden"
        >
          <ChatPanel
            messages={messages}
            isTyping={isTyping}
            onSendMessage={sendTextMessage}
            onSearchFilm={searchFilmByTitle}
            onToggleFav={handleToggleFav}
            onFocusRef={focusChatRef}
          />
        </section>
      </main>

      {/* ── WHEEL TRIGGER ──────────────────────────────────────────────── */}
      <WheelTrigger onClick={() => setWheelOpen(true)} />

      {/* ── WHEEL MODAL ────────────────────────────────────────────────── */}
      <WheelModal
        isOpen={wheelOpen}
        onClose={() => setWheelOpen(false)}
        onResult={handleWheelResult}
      />

      {/* ── TOAST ──────────────────────────────────────────────────────── */}
      <Toast visible={toast.visible} message={toast.message} />
    </>
  )
}

// src/components/wheel/WheelModal.jsx
import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useLang } from '../../context/LanguageContext'
import { useFavourites } from '../../context/FavouritesContext'
import { WHEEL_MOODS, AMBIENT_COLORS } from '../../data/films'
import { getFilmByMood } from '../../services/api'
// ─── AMBIENT CANVAS HOOK ─────────────────────────────────────────────────
const useAmbient = (overlayRef) => {
  const canvasRef = useRef(null)
  const rafRef    = useRef(null)
  const particles = useRef([])

  const stop = useCallback(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
  }, [])

  const start = useCallback((key) => {
    const overlay = overlayRef.current
    if (!overlay) return
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas')
      canvasRef.current.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;'
      overlay.insertBefore(canvasRef.current, overlay.firstChild)
    }
    const cvs = canvasRef.current
    cvs.width  = overlay.offsetWidth  || window.innerWidth
    cvs.height = overlay.offsetHeight || window.innerHeight
    const ctx   = cvs.getContext('2d')
    const acol  = key ? AMBIENT_COLORS[key] : null
    particles.current = Array.from({ length: 36 }, () => ({
      x:     Math.random() * cvs.width,
      y:     Math.random() * cvs.height,
      r:     1 + Math.random() * 2.5,
      op:    0.06 + Math.random() * 0.18,
      spd:   0.18 + Math.random() * 0.28,
      ang:   Math.random() * Math.PI * 2,
      drift: (Math.random() - 0.5) * 0.008,
      col:   acol ? acol.col : '#c9943a',
      pulse: Math.random() * Math.PI * 2,
      pspd:  0.012 + Math.random() * 0.018,
    }))

    const draw = () => {
      const W = cvs.width, H = cvs.height
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = 'rgba(10,7,2,0.90)'
      ctx.fillRect(0, 0, W, H)
      const now    = performance.now() * 0.001
      const breathe = 0.82 + 0.06 * Math.sin(now * 0.4)
      if (acol) {
        const g1 = ctx.createRadialGradient(W*.5,H*.5,0,W*.5,H*.5,W*.7)
        g1.addColorStop(0, `hsla(${acol.h},${acol.sat},14%,${0.45*breathe})`)
        g1.addColorStop(0.5,`hsla(${acol.h},${acol.sat},8%,${0.3*breathe})`)
        g1.addColorStop(1, 'transparent')
        ctx.fillStyle = g1; ctx.fillRect(0,0,W,H)
        ;[[0,0],[W,0],[0,H],[W,H]].forEach(([px,py]) => {
          const g2 = ctx.createRadialGradient(px,py,0,px,py,W*.5)
          g2.addColorStop(0,`hsla(${acol.h},${acol.sat},6%,0.5)`)
          g2.addColorStop(1,'transparent')
          ctx.fillStyle = g2; ctx.fillRect(0,0,W,H)
        })
        const sweepX = W * ((now * 0.08) % 1)
        const gs = ctx.createLinearGradient(sweepX-W*.3,0,sweepX+W*.3,0)
        gs.addColorStop(0,'transparent')
        gs.addColorStop(0.5,`hsla(${acol.h},${acol.sat},20%,0.06)`)
        gs.addColorStop(1,'transparent')
        ctx.fillStyle = gs; ctx.fillRect(0,0,W,H)
      }
      for (let y=0;y<H;y+=4) { ctx.fillStyle='rgba(0,0,0,0.04)'; ctx.fillRect(0,y,W,2) }
      particles.current.forEach(p => {
        p.ang += p.drift; p.x += Math.cos(p.ang)*p.spd; p.y -= p.spd*0.6
        p.pulse += p.pspd
        const alpha = p.op*(0.6+0.4*Math.sin(p.pulse))
        if (p.y < -10) p.y = H+10
        if (p.x < -10) p.x = W+10
        if (p.x > W+10) p.x = -10
        const hex = Math.round(alpha*255).toString(16).padStart(2,'0')
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2)
        ctx.fillStyle = p.col+hex; ctx.fill()
      })
      rafRef.current = requestAnimationFrame(draw)
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    draw()
  }, [overlayRef])

  useEffect(() => () => stop(), [stop])
  return useMemo(() => ({ start, stop }), [start, stop])
}

// ─── WHEEL DRAW ──────────────────────────────────────────────────────────
const drawWheel = (canvas, angle, moodName) => {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const cx = 170, cy = 170, r = 158
  const sliceAng = (2 * Math.PI) / WHEEL_MOODS.length
  ctx.clearRect(0, 0, 340, 340)
  ctx.beginPath(); ctx.arc(cx,cy,r+6,0,2*Math.PI)
  ctx.strokeStyle='rgba(201,148,58,0.35)'; ctx.lineWidth=3; ctx.stroke()

  WHEEL_MOODS.forEach((m, i) => {
    const start=angle+i*sliceAng, end=start+sliceAng, mid=start+sliceAng/2
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,start,end); ctx.closePath()
    const grad=ctx.createRadialGradient(cx,cy,20,cx,cy,r)
    grad.addColorStop(0,m.color); grad.addColorStop(1,m.light+'99')
    ctx.fillStyle=grad; ctx.fill()
    ctx.strokeStyle='rgba(201,148,58,0.25)'; ctx.lineWidth=1.5; ctx.stroke()
    const dotX=cx+(r-10)*Math.cos(start), dotY=cy+(r-10)*Math.sin(start)
    ctx.beginPath(); ctx.arc(dotX,dotY,3,0,2*Math.PI); ctx.fillStyle='rgba(201,148,58,0.5)'; ctx.fill()
    ctx.save(); ctx.translate(cx+r*.62*Math.cos(mid),cy+r*.62*Math.sin(mid))
    ctx.rotate(mid+Math.PI/2); ctx.font='20px serif'; ctx.textAlign='center'; ctx.textBaseline='middle'
    ctx.fillText(m.emoji,0,0); ctx.restore()
    ctx.save(); ctx.translate(cx+r*.36*Math.cos(mid),cy+r*.36*Math.sin(mid))
    ctx.rotate(mid+Math.PI/2); ctx.font="bold 11px 'Special Elite',cursive"
    ctx.fillStyle='#f0e8d5'; ctx.textAlign='center'; ctx.textBaseline='middle'
    ctx.shadowColor='rgba(0,0,0,0.8)'; ctx.shadowBlur=4
    ctx.fillText(moodName(m.key),0,0); ctx.restore()
  })
}

// ─── WHEEL MODAL ─────────────────────────────────────────────────────────
export const WheelModal = ({ isOpen, onClose, onResult }) => {
  const { t, lang, moodName } = useLang()
  const { isFaved, toggleFav }  = useFavourites()
  const overlayRef  = useRef(null)
  const canvasRef   = useRef(null)
  const wheelAngle  = useRef(0)
  const rafRef      = useRef(null)
  const [spinning, setSpinning]   = useState(false)
  const [result, setResult]       = useState(null)
  const ambient = useAmbient(overlayRef)

  useEffect(() => {
    if (isOpen) {
      drawWheel(canvasRef.current, wheelAngle.current, moodName)
      setResult(null)
      ambient.start(null)
    } else {
      ambient.stop()
    }
  }, [isOpen, moodName, ambient])

  // redraw on lang change
  useEffect(() => {
    if (isOpen) drawWheel(canvasRef.current, wheelAngle.current, moodName)
  }, [lang, isOpen, moodName])

  const spin = useCallback(() => {
    if (spinning) return
    setSpinning(true)
    setResult(null)
    const sliceAng   = (2*Math.PI)/WHEEL_MOODS.length
    const extraSpins = (5+Math.random()*5)*2*Math.PI
    const targetIdx  = Math.floor(Math.random()*WHEEL_MOODS.length)
    const targetMid  = targetIdx*sliceAng+sliceAng/2
    const targetFin  = Math.PI-targetMid
    const total      = extraSpins+((targetFin-wheelAngle.current%(2*Math.PI)+4*Math.PI)%(2*Math.PI))
    const dur=4200, t0=performance.now(), a0=wheelAngle.current
    const ease = p => 1-Math.pow(1-p,4)
    const step = (now) => {
      const prog = Math.min((now-t0)/dur,1)
      wheelAngle.current = a0+total*ease(prog)
      drawWheel(canvasRef.current, wheelAngle.current, moodName)
      if (prog<1) { rafRef.current=requestAnimationFrame(step) }
      else {
        setSpinning(false)
        const mood = WHEEL_MOODS[targetIdx]
        getFilmByMood(mood.key, lang).then(film => {
          const res = { moodKey: mood.key, emoji: mood.emoji, film }
          setResult(res)
          ambient.start(mood.key)
          onResult?.(mood.key, film)
        }).catch(() => setSpinning(false))
      }
    }
    rafRef.current=requestAnimationFrame(step)
  }, [spinning, moodName, lang, ambient, onResult])

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const handleClose = useCallback(() => { ambient.stop(); onClose() }, [ambient, onClose])

  const handleOverlayClick = useCallback((e) => {
    if (e.target === overlayRef.current) handleClose()
  }, [handleClose])

  if (!isOpen) return null

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[200] flex flex-col items-center overflow-y-auto py-6 backdrop-blur-[4px] bg-[rgba(10,7,2,0.88)]"
      role="dialog"
      aria-modal="true"
      aria-label="Mood Çarkı"
    >
      {/* Mood colour tint — z-2 sits above ambient canvas (z-0), below content (z-201) */}
      {result && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            zIndex: 2,
            background: `radial-gradient(ellipse at 50% 42%, hsla(${AMBIENT_COLORS[result.moodKey]?.h},${AMBIENT_COLORS[result.moodKey]?.sat},22%,0.72) 0%, hsla(${AMBIENT_COLORS[result.moodKey]?.h},${AMBIENT_COLORS[result.moodKey]?.sat},12%,0.45) 55%, transparent 78%)`,
          }}
        />
      )}

      {/* Close btn */}
      <button
        onClick={handleClose}
        aria-label="Kapat"
        className="
          absolute top-5 right-6 z-10
          bg-transparent border border-[#5c4a2a] text-[#8a7458]
          w-[34px] h-[34px] rounded-full cursor-pointer text-base
          flex items-center justify-center transition-all duration-200
          hover:border-[#a63d2f] hover:text-[#f0e8d5]
        "
      >
        ×
      </button>

      {/* Corner tick marks */}
      {(['top-4 left-4','top-4 right-4','bottom-4 left-4','bottom-4 right-4']).map((pos) => (
        <span
          key={pos}
          aria-hidden="true"
          className={`absolute ${pos} w-5 h-5 pointer-events-none`}
          style={{
            borderTop: pos.includes('top') ? '1px solid rgba(201,148,58,0.35)' : 'none',
            borderBottom: pos.includes('bottom') ? '1px solid rgba(201,148,58,0.35)' : 'none',
            borderLeft: pos.includes('left') ? '1px solid rgba(201,148,58,0.35)' : 'none',
            borderRight: pos.includes('right') ? '1px solid rgba(201,148,58,0.35)' : 'none',
          }}
        />
      ))}

      {/* Top film-strip accent */}
      <div aria-hidden="true" className="fixed top-0 left-0 right-0 h-[6px] z-[202] flex" style={{ opacity: 0.35 }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="flex-1 border-r border-[rgba(201,148,58,0.4)]"
            style={{ background: i % 2 === 0 ? 'rgba(201,148,58,0.5)' : 'transparent' }} />
        ))}
      </div>
      <div aria-hidden="true" className="fixed bottom-0 left-0 right-0 h-[6px] z-[202] flex" style={{ opacity: 0.35 }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="flex-1 border-r border-[rgba(201,148,58,0.4)]"
            style={{ background: i % 2 === 0 ? 'rgba(201,148,58,0.5)' : 'transparent' }} />
        ))}
      </div>

      {/* Modal content */}
      <div
        className="relative z-[201] flex flex-col items-center gap-5 my-auto"
        style={{ transform: 'scale(1)', transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1)' }}
      >
        {/* Title */}
        <div className="text-center">
          <h2 className="font-playfair text-[1.4rem] font-black text-[#f0e8d5] tracking-[0.1em]">
            {t('wheelTitle')}
          </h2>
          <span className="block font-elite text-[0.6rem] tracking-[0.4em] text-[#c9943a] mt-1">
            {t('wheelSub')}
          </span>
        </div>

        {/* Canvas + pointer + hub */}
        <div className="relative w-[340px] h-[340px]"
          style={{ filter: result ? `drop-shadow(0 0 18px ${AMBIENT_COLORS[result.moodKey]?.col}88)` : 'drop-shadow(0 0 10px rgba(201,148,58,0.25))' }}
        >
          <canvas ref={canvasRef} width={340} height={340} />
          {/* Pointer */}
          <div
            aria-hidden="true"
            className="absolute top-1/2 -left-[18px] -translate-y-1/2"
            style={{
              width:0, height:0,
              borderTop:'12px solid transparent', borderBottom:'12px solid transparent',
              borderLeft:'22px solid #c9943a',
              filter:'drop-shadow(0 0 6px rgba(201,148,58,0.8))',
            }}
          />
          {/* Hub */}
          <div
            aria-hidden="true"
            className="
              absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
              w-11 h-11 rounded-full flex items-center justify-center text-xl z-[5]
              border-[3px] border-[#f0e8d5]
              shadow-[0_0_20px_rgba(201,148,58,0.5)]
            "
            style={{ background:'radial-gradient(circle, #c9943a, #a63d2f)' }}
          >
            🎬
          </div>
        </div>

        {/* Mood badge — between wheel and spin button */}
        <div className="h-14 flex items-center justify-center -mt-3">
          {result && !spinning ? (
            <div
              className="flex items-center gap-3 px-7 py-3 rounded-full border-2 animate-fadeUp"
              style={{
                borderColor: AMBIENT_COLORS[result.moodKey]?.col,
                background: `rgba(10,7,2,0.82)`,
                boxShadow: `0 0 28px ${AMBIENT_COLORS[result.moodKey]?.col}cc, inset 0 0 20px ${AMBIENT_COLORS[result.moodKey]?.col}22`,
              }}
            >
              <span className="text-2xl leading-none">{result.emoji}</span>
              <span
                className="font-playfair text-[1.05rem] font-bold tracking-[0.15em] uppercase"
                style={{
                  color: AMBIENT_COLORS[result.moodKey]?.col,
                  textShadow: `0 0 16px ${AMBIENT_COLORS[result.moodKey]?.col}cc`,
                }}
              >
                {moodName(result.moodKey)}
              </span>
            </div>
          ) : (
            <div className="h-14" />
          )}
        </div>

        {/* Spin button */}
        <button
          onClick={spin}
          disabled={spinning}
          className="
            bg-[#c9943a] text-[#1a1209] border-none
            px-10 py-3.5 font-elite text-[0.8rem] tracking-[0.3em] uppercase
            cursor-pointer transition-all duration-200
            shadow-[3px_3px_0_#5c4a2a]
            hover:enabled:bg-[#d4681e] hover:enabled:-translate-x-px hover:enabled:-translate-y-px
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          {spinning ? '◌' : (result ? t('spinAgain') : t('spinBtn'))}
        </button>

        {/* Result card */}
        {result && (
          <div
            className="
              animate-fadeUp
              bg-gradient-to-br from-[rgba(166,61,47,0.2)] to-[rgba(201,148,58,0.12)]
              border border-[rgba(201,148,58,0.5)] rounded-md
              p-5 max-w-[360px] w-full text-center
            "
          >
            {/* Poster + info row */}
            <div className="flex gap-4 items-start text-left">
              {result.film.poster_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w154${result.film.poster_path}`}
                  alt={result.film.title}
                  className="w-[72px] h-[108px] rounded-sm object-cover flex-shrink-0 border border-[rgba(201,148,58,0.3)]"
                  loading="lazy"
                />
              ) : (
                <div className="w-[72px] h-[108px] rounded-sm flex-shrink-0 flex items-center justify-center text-3xl bg-gradient-to-br from-[#a63d2f] to-[#5c4a2a] border border-[rgba(201,148,58,0.3)]">
                  {result.emoji}
                </div>
              )}
              <div className="flex-1 min-w-0 pt-1">
                <p className="font-elite text-[0.6rem] tracking-[0.25em] text-[#c9943a] uppercase mb-1.5">
                  {result.emoji} {moodName(result.moodKey)}
                </p>
                <h3 className="font-playfair text-[1.05rem] font-bold text-[#f0e8d5] leading-tight mb-1">
                  {result.film.title}
                </h3>
                <p className="font-elite text-[0.6rem] tracking-[0.18em] text-[#8a7458]">
                  {result.film.year} · {result.film.genre}
                </p>
              </div>
            </div>

            {/* Fav button */}
            <button
              onClick={async () => {
                await toggleFav(result.film, result.moodKey)
                setResult(r => ({ ...r })) // force re-render
              }}
              className={`
                mt-3.5 w-full bg-transparent font-elite text-[0.68rem]
                tracking-[0.2em] px-4 py-2.5 cursor-pointer transition-all duration-200
                border
                ${isFaved(result.film.title)
                  ? 'text-[#e88080] border-[#a63d2f] bg-[rgba(166,61,47,0.1)]'
                  : 'text-[#e2d4b7] border-[rgba(201,148,58,0.3)] hover:border-[#a63d2f] hover:text-[#e88080]'
                }
              `}
            >
              {isFaved(result.film.title) ? t('wrFavAdded') : t('wrFavAdd')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// src/components/layout/FilmStrip.jsx
import { useEffect, useRef } from 'react'

const HOLE_COUNT = 60

export const FilmStrip = () => {
  const stripRef = useRef(null)

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    strip.innerHTML = ''
    for (let i = 0; i < HOLE_COUNT; i++) {
      const hole = document.createElement('div')
      hole.className = 'w-3 h-2.5 rounded-sm bg-[#1a1209] border border-[rgba(201,148,58,0.15)] flex-shrink-0'
      strip.appendChild(hole)
    }
  }, [])

  return (
    <aside
      aria-hidden="true"
      className="
        film-strip-fixed
        fixed right-0 top-0 bottom-0 w-[38px]
        bg-[#0d0a05] border-l border-[rgba(201,148,58,0.1)]
        flex flex-col items-center py-3 gap-2 z-10
      "
      ref={stripRef}
    />
  )
}

// src/pages/NotFoundPage.jsx
import { Link } from 'react-router-dom'

export const NotFoundPage = () => (
  <main className="flex flex-col items-center justify-center min-h-[70vh] gap-6 text-center px-6">
    <span className="font-playfair text-[8rem] font-black text-[rgba(201,148,58,0.08)] leading-none select-none">
      404
    </span>
    <h1 className="font-playfair text-[2rem] font-black text-[#f0e8d5] -mt-10">
      Sahne Bulunamadı
    </h1>
    <p className="font-elite text-[0.7rem] tracking-[0.3em] text-[#8a7458] uppercase">
      Bu sayfa film rulondan düştü.
    </p>
    <Link
      to="/"
      className="
        font-elite text-[0.7rem] tracking-[0.2em] uppercase no-underline
        border border-[rgba(201,148,58,0.3)] text-[#c9943a]
        px-6 py-3 transition-all duration-200
        hover:border-[#c9943a] hover:text-[#f0e8d5]
      "
    >
      ← Ana Sayfaya Dön
    </Link>
  </main>
)

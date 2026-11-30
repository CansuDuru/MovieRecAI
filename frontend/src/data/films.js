// src/data/films.js
// ─── UI CONSTANTS ─────────────────────────────────────────────────────────
// All movie data comes from the FastAPI backend (PostgreSQL + recommendation engine).

// ─── WHEEL MOODs ─────────────────────────────────────────────────────────
export const WHEEL_MOODS = [
  { key: 'anger',    emoji: '🤬', color: '#5c1208', light: '#a63020' },
  { key: 'disgust',  emoji: '🤢', color: '#1a3a10', light: '#4a7a30' },
  { key: 'fear',     emoji: '😨', color: '#1a1050', light: '#4a3a90' },
  { key: 'joy',      emoji: '😀', color: '#6e5200', light: '#c9943a' },
  { key: 'sadness',  emoji: '😭', color: '#0e2246', light: '#2e5a8e' },
  { key: 'surprise', emoji: '😲', color: '#5c3000', light: '#b86e20' },
]

// ─── MOOD GLOW RENKLERİ ───────────────────────────────────────────────────
export const MOOD_GLOW = {
  anger:    { glow: 'rgba(180,30,20,0.7)',   ring: 'rgba(220,60,40,0.9)'   },
  disgust:  { glow: 'rgba(40,120,30,0.65)',  ring: 'rgba(70,160,50,0.9)'   },
  fear:     { glow: 'rgba(50,30,160,0.65)',  ring: 'rgba(80,60,210,0.9)'   },
  joy:      { glow: 'rgba(200,140,10,0.65)', ring: 'rgba(220,170,30,0.9)'  },
  sadness:  { glow: 'rgba(20,70,160,0.65)',  ring: 'rgba(40,100,210,0.9)'  },
  surprise: { glow: 'rgba(180,90,10,0.65)',  ring: 'rgba(220,130,30,0.9)'  },
}

// ─── AMBIENT RENKLER (Wheel overlay için) ────────────────────────────────
export const AMBIENT_COLORS = {
  anger:    { h: 5,   sat: '70%', col: '#c03020' },
  disgust:  { h: 115, sat: '45%', col: '#4a8a30' },
  fear:     { h: 255, sat: '55%', col: '#4a3a90' },
  joy:      { h: 42,  sat: '70%', col: '#c9943a' },
  sadness:  { h: 215, sat: '55%', col: '#2e5a8e' },
  surprise: { h: 32,  sat: '60%', col: '#b86e20' },
}

// ─── KEYWORD → MOOD (chat analizi için) ─────────────────────────────────
export const MOOD_KEYWORDS = {
  anger:    /öfke|sinir|kızgın|hiddet|rage|anger/i,
  disgust:  /iğrenç|mide|tiksin|nefret|disgust/i,
  fear:     /korku|endişe|kaygı|panik|fear|korkuyo/i,
  joy:      /mutlu|neşe|sevinç|harika|joy/i,
  sadness:  /üzgün|hüzün|melankoli|ağlıyo|sadness/i,
  surprise: /şaşırdım|beklemedim|surprise|vay be/i,
}

// ─── FAVORİLER SAYFASI — MOOD META ───────────────────────────────────────
export const MOOD_META = {
  anger:    { emoji: '🤬', color: '#5c1208', light: '#c03020', tag: '#3a0808' },
  disgust:  { emoji: '🤢', color: '#1a3a10', light: '#4a8a30', tag: '#0e2408' },
  fear:     { emoji: '😨', color: '#1a1050', light: '#4a3a90', tag: '#100830' },
  joy:      { emoji: '😀', color: '#6e5200', light: '#c9943a', tag: '#4a3800' },
  sadness:  { emoji: '😭', color: '#0e2246', light: '#2e5a8e', tag: '#081430' },
  surprise: { emoji: '😲', color: '#5c3000', light: '#b86e20', tag: '#3a1c00' },
}

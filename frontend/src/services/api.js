// src/services/api.js
// ─── API SERVİS KATMANI ────────────────────────────────────────────────────
// FastAPI backend'e bağlanır.  Backend çevrimdışıysa mock data ile devam eder.

import axios from 'axios'
import { MOOD_KEYWORDS } from '../data/films'

// ─── AXIOS INSTANCE ────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

// Stable anonymous user ID — generated once, persisted in localStorage
const getUserId = () => {
  let uid = localStorage.getItem('moodreel_uid')
  if (!uid) {
    uid = (window.crypto && crypto.randomUUID) 
      ? crypto.randomUUID() 
      : 'uid_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('moodreel_uid', uid)
  }
  return uid
}

// Request interceptor — attaches user ID and optional JWT
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('moodreel_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['X-User-Id'] = getUserId()
  return config
})

// Response interceptor — global error handling
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    return Promise.reject(err)
  }
)

// ─── HELPERS ──────────────────────────────────────────────────────────────
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const moodKeyToVector = (moodKey) => ({
  anger:    moodKey === 'anger'    ? 1.0 : 0.0,
  disgust:  moodKey === 'disgust'  ? 1.0 : 0.0,
  fear:     moodKey === 'fear'     ? 1.0 : 0.0,
  joy:      moodKey === 'joy'      ? 1.0 : 0.0,
  neutral:  0.0,
  sadness:  moodKey === 'sadness'  ? 1.0 : 0.0,
  surprise: moodKey === 'surprise' ? 1.0 : 0.0,
})

// ─── RECOMMENDATION API ────────────────────────────────────────────────────

/**
 * POST /api/v1/recommend/mood
 * Returns a list of RecommendedMovie objects sorted by final_score.
 */
export const recommendByMood = async (emotionVector, preferredGenres = [], topK = 5, lang = 'tr', excludeIds = []) => {
  const { data } = await apiClient.post('/recommend/mood', {
    emotion_vector: emotionVector,
    preferred_genres: preferredGenres,
    top_k: topK,
    lang,
    exclude_ids: excludeIds,
  })
  return data
}

/**
 * POST /api/v1/recommend/favorites
 * Returns recommendations based on a list of favorite movie titles.
 */
export const recommendByFavorites = async (titles, topK = 5, lang = 'tr') => {
  const { data } = await apiClient.post('/recommend/favorites', {
    titles,
    top_k: topK,
    lang,
  })
  return data
}

// ─── FILM SERVICES (backward-compatible wrappers) ─────────────────────────

/**
 * Mood'a göre tek film öner.
 * Internally calls recommendByMood and returns the first result.
 * Preserves existing useChat.js contract.
 */
export const getFilmByMood = async (moodKey, lang = 'tr', excludeIds = []) => {
  const vector = moodKeyToVector(moodKey)
  const result = await recommendByMood(vector, [], 5, lang, excludeIds)
  const first = result.recommendations?.[0]
  if (!first) throw new Error(`No film found for mood: ${moodKey}`)
  return first
}

/**
 * Mood'a göre birden fazla film öner (chat'te 2-3 kart göstermek için).
 */
export const getFilmsByMood = async (moodKey, lang = 'tr', topK = 3, excludeIds = []) => {
  const vector = moodKeyToVector(moodKey)
  const result = await recommendByMood(vector, [], topK, lang, excludeIds)
  return result.recommendations ?? []
}

/**
 * Blended emotion vector → multiple films.
 * Used for multi-mood manual selection.
 */
export const getFilmsByVector = async (vector, lang = 'tr', topK = 3, excludeIds = []) => {
  const result = await recommendByMood(vector, [], topK, lang, excludeIds)
  return result.recommendations ?? []
}

/**
 * GET /api/v1/movies/{id}
 * Film detayını getir.
 */
export const getMovieById = async (id) => {
  const { data } = await apiClient.get(`/movies/${id}`)
  return data // MovieDetail
}

// ─── FILM TITLE ANALYSIS ──────────────────────────────────────────────────

/**
 * Film başlığını AI ile analiz et.
 * POST /api/v1/analyze/film — backend OpenAI GPT-4o-mini kullanır.
 */
export const analyzeFilmWithAI = async (filmTitle) => {
  const { data } = await apiClient.post('/analyze/film', { title: filmTitle })
  return data.emotion
}

// ─── NLP SERVICES ─────────────────────────────────────────────────────────

/**
 * Serbest metin girişinden mood tespit et (keyword tabanlı — fallback).
 */
export const detectMoodFromText = async (text) => {
  await delay(200)
  for (const [mood, regex] of Object.entries(MOOD_KEYWORDS)) {
    if (regex.test(text)) return mood
  }
  return null
}

/**
 * POST /api/v1/chat
 * Sends a user message to the chatbot backend for NLU + recommendation.
 * Returns { reply, mode, recommendations, mood_key }.
 * Falls back to local keyword detection on backend error.
 */
export const sendChatMessage = async (message, history = [], lang = 'tr', excludeIds = []) => {
  try {
    const { data } = await apiClient.post('/chat', {
      message,
      history: history.map((m) => ({ role: m.role, content: m.content })),
      lang,
      top_n: 3,
      exclude_ids: excludeIds,
    })
    return data // ChatResponse
  } catch {
    // Fallback to local keyword mood detection
    const mood = await detectMoodFromText(message)
    return { reply: null, mode: mood ? 2 : 0, recommendations: [], mood_key: mood }
  }
}

// ─── FAVORİ SERVİSLERİ ────────────────────────────────────────────────────
// Backend tabanlı — X-User-Id header ile anonim kullanıcı kalıcılığı.

export const getFavourites = async () => {
  try {
    const { data } = await apiClient.get('/favourites')
    return data
  } catch {
    return []
  }
}

export const addFavourite = async (film, moodKey) => {
  const body = {
    movie_id: film.id || null,
    title:    film.title,
    year:     film.year   || '',
    genre:    film.genre  || '',
    emoji:    film.emoji  || '🎬',
    reason:   film.reason || '',
    rating:         Math.min(5, Math.max(1, Math.round((film.vote_average || 6) / 2))),
    mood:           moodKey,
    poster_path:    film.poster_path    || null,
    overview:       film.overview       || '',
    emotion_vector: film.emotion_vector || null,
    added:    new Date().toISOString().slice(0, 10),
  }
  const { data } = await apiClient.post('/favourites', body)
  return data
}

export const removeFavourite = async (id) => {
  await apiClient.delete(`/favourites/${id}`)
}

export const updateFavouriteRating = async (id, rating) => {
  const { data } = await apiClient.patch(`/favourites/${id}`, { rating })
  return data
}

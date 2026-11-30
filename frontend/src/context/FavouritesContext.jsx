// src/context/FavouritesContext.jsx
import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { getFavourites, addFavourite, removeFavourite, updateFavouriteRating } from '../services/api'

const FavouritesContext = createContext(null)

export const FavouritesProvider = ({ children }) => {
  const [favs, setFavs]       = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getFavourites()
      .then(setFavs)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const isFaved = useCallback(
    (title) => favs.some((f) => f.title === title),
    [favs]
  )

  const toggleFav = useCallback(async (film, moodKey) => {
    if (isFaved(film.title)) {
      const existing = favs.find((f) => f.title === film.title)
      if (!existing) return { action: 'none', film }
      await removeFavourite(existing.id)
      setFavs((prev) => prev.filter((f) => f.id !== existing.id))
      return { action: 'removed', film }
    } else {
      const newFav = await addFavourite(film, moodKey)
      setFavs((prev) => [...prev, newFav])
      return { action: 'added', film }
    }
  }, [isFaved, favs])

  const updateRating = useCallback(async (id, rating) => {
    try {
      const updated = await updateFavouriteRating(id, rating)
      setFavs((prev) => prev.map((f) => (f.id === updated.id ? updated : f)))
    } catch {
      // rating update failed silently — local state unchanged
    }
  }, [])

  return (
    <FavouritesContext.Provider value={{ favs, loading, isFaved, toggleFav, updateRating }}>
      {children}
    </FavouritesContext.Provider>
  )
}

export const useFavourites = () => {
  const ctx = useContext(FavouritesContext)
  if (!ctx) throw new Error('useFavourites must be used within FavouritesProvider')
  return ctx
}

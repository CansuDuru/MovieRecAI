// src/hooks/useToast.js
import { useState, useCallback, useRef } from 'react'

export const useToast = () => {
  const [toast, setToast] = useState({ visible: false, message: '' })
  const timerRef = useRef(null)

  const showToast = useCallback((message) => {
    clearTimeout(timerRef.current)
    setToast({ visible: true, message })
    timerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }))
    }, 2800)
  }, [])

  return { toast, showToast }
}

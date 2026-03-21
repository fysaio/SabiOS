'use client'
import { useState, useEffect, useCallback, useRef } from 'react'

interface UseFocusTimerProps {
  durationMinutes: number
  onComplete?: () => void
  onPause?: () => void
}

export function useFocusTimer({ durationMinutes, onComplete, onPause }: UseFocusTimerProps) {
  const totalSeconds = durationMinutes * 60
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const progress = 1 - secondsLeft / totalSeconds
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false)
            setIsComplete(true)
            onComplete?.()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, secondsLeft])

  const start = useCallback(() => setIsRunning(true), [])
  
  const pause = useCallback(() => {
    setIsRunning(false)
    onPause?.()
  }, [onPause])

  const reset = useCallback(() => {
    setIsRunning(false)
    setIsComplete(false)
    setSecondsLeft(totalSeconds)
  }, [totalSeconds])

  return { secondsLeft, isRunning, isComplete, progress, display, start, pause, reset }
}

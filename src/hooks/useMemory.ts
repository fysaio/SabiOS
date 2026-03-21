'use client'
import { useState, useEffect } from 'react'

export function useMemory() {
  const [memory, setMemory] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMemory = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/memory')
      if (!res.ok) throw new Error('Failed to fetch memory')
      const data = await res.json()
      setMemory(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMemory()
  }, [])

  return { memory, loading, error, refresh: fetchMemory }
}

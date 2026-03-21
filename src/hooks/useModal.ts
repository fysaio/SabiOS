'use client'
import { useState, useCallback } from 'react'

interface ModalState {
  isOpen: boolean
  componentType: string | null
  componentData: Record<string, unknown> | null
}

export function useModal() {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    componentType: null,
    componentData: null
  })

  const openModal = useCallback((componentType: string, componentData: Record<string, unknown> | null = null) => {
    setModal({ isOpen: true, componentType, componentData })
  }, [])

  const closeModal = useCallback(() => {
    setModal({ isOpen: false, componentType: null, componentData: null })
  }, [])

  return { ...modal, openModal, closeModal }
}

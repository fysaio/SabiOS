import { create } from 'zustand'

interface ModalState {
  activeModal: string | null
  componentData: Record<string, unknown> | null
  openModal: (modal: string, data?: Record<string, unknown>) => void
  closeModal: () => void
}

export const useModalStore = create<ModalState>((set) => ({
  activeModal: null,
  componentData: null,
  openModal: (modal, data = undefined) => set({ activeModal: modal, componentData: data || null }),
  closeModal: () => set({ activeModal: null, componentData: null })
}))

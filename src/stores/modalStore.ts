import { create } from 'zustand'

interface ModalState {
  activeModal: string | null
  componentData: any | null
  openModal: (modal: string, data?: any) => void
  closeModal: () => void
}

export const useModalStore = create<ModalState>((set) => ({
  activeModal: null,
  componentData: null,
  openModal: (modal, data = null) => set({ activeModal: modal, componentData: data }),
  closeModal: () => set({ activeModal: null, componentData: null })
}))

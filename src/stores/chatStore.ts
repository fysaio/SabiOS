import { create } from 'zustand'

interface ChatState {
  currentMode: string
  isTyping: boolean
  setTyping: (typing: boolean) => void
  setMode: (mode: string) => void
}

export const useChatStore = create<ChatState>((set) => ({
  currentMode: 'morning_briefing',
  isTyping: false,
  setTyping: (typing) => set({ isTyping: typing }),
  setMode: (mode) => set({ currentMode: mode })
}))

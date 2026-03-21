import { create } from 'zustand'
import type { UIMessage } from '@ai-sdk/react'

interface ChatState {
  currentMode: string
  isTyping: boolean
  messages: UIMessage[]
  setTyping: (typing: boolean) => void
  setMode: (mode: string) => void
  setMessages: (msgs: UIMessage[]) => void
  clearMessages: () => void
}

export const useChatStore = create<ChatState>((set) => ({
  currentMode: 'morning_briefing',
  isTyping: false,
  messages: [],
  setTyping: (typing) => set({ isTyping: typing }),
  setMode: (mode) => set({ currentMode: mode }),
  setMessages: (msgs) => set({ messages: msgs }),
  clearMessages: () => set({ messages: [] })
}))

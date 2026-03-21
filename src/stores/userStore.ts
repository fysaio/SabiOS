import { create } from 'zustand'

interface UserProfile {
  name: string
  plan: 'free' | 'pro' | 'student'
  streak: number
}

interface UserState {
  profile: UserProfile | null
  setProfile: (profile: UserProfile) => void
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile })
}))

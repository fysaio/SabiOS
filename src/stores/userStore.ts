import { create } from 'zustand'

interface UserProfile {
  name: string
  plan: 'free' | 'pro' | 'student'
  streak: number
}

interface UserState {
  profile: UserProfile | null
  setProfile: (profile: UserProfile) => void
  plan: 'free' | 'pro' | 'student' | null
  isPro: boolean
  setPlan: (plan: 'free' | 'pro' | 'student') => void
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
  plan: null,
  isPro: false,
  setPlan: (plan) => set({ plan, isPro: plan === 'pro' || plan === 'student' })
}))

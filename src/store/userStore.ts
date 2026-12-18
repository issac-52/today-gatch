import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface UserProfile {
  nickname: string
  birthdate: string // YYYY-MM-DD
  birthtime: string | null // HH:mm
}

interface UserState {
  profile: UserProfile | null
  setProfile: (profile: UserProfile) => void
  reset: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
      reset: () => set({ profile: null }),
    }),
    { name: 'today-gatch:user', version: 1 },
  ),
)

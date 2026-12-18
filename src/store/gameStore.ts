import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** 하루 단위 게임 진행 상태 (운세 기준일 문자열로 관리) */
interface GameState {
  /** 오늘의 운세 캡슐을 뽑은 운세 기준일 */
  pulledDate: string | null
  /** 굿을 완료한 운세 기준일 */
  ritualDate: string | null
  soundOn: boolean
  markPulled: (fortuneDate: string) => void
  markRitual: (fortuneDate: string) => void
  toggleSound: () => void
  resetDaily: () => void
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      pulledDate: null,
      ritualDate: null,
      soundOn: true,
      markPulled: (d) => set({ pulledDate: d }),
      markRitual: (d) => set({ ritualDate: d }),
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
      resetDaily: () => set({ pulledDate: null, ritualDate: null }),
    }),
    { name: 'today-gatch:game', version: 1 },
  ),
)

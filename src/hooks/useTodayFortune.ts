import { useEffect, useMemo } from 'react'
import { calculateFortune, getFortuneDate } from '../lib/fortune'
import { pruneOldDailyCache } from '../services/reading'
import { useGameStore } from '../store/gameStore'
import type { UserProfile } from '../store/userStore'
import { useNow } from './useNow'

/** 오늘의 운세 + 굿 부스트 적용 여부 */
export function useTodayFortune(profile: UserProfile) {
  const now = useNow()
  const fortuneDate = getFortuneDate(now)
  const fortune = useMemo(
    () => calculateFortune({ birthdate: profile.birthdate, birthtime: profile.birthtime, fortuneDate }),
    [profile.birthdate, profile.birthtime, fortuneDate],
  )
  const ritualDone = useGameStore((s) => s.ritualDate === fortuneDate)
  const pulled = useGameStore((s) => s.pulledDate === fortuneDate)
  const boost = ritualDone ? fortune.ritualBoost : 0

  useEffect(() => pruneOldDailyCache(fortuneDate), [fortuneDate])

  return {
    now,
    fortuneDate,
    fortune,
    pulled,
    ritualDone,
    boost,
    displayScore: Math.min(95, fortune.bestScore + boost),
  }
}

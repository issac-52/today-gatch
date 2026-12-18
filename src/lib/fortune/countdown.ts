/**
 * 카운트다운 상태 계산 (FORTUNE_SPEC §8.2) — 순수 함수
 */
import { fortuneMinutesToDate } from './fortuneDate.js'
import type { Fortune, TimeSlot } from './types.js'

export type CountdownState =
  | { phase: 'before'; minutesLeft: number }
  | { phase: 'now' }
  | { phase: 'after'; next: TimeSlot | null; nextMinutesLeft: number | null }

export function getCountdown(fortune: Fortune, now: Date = new Date()): CountdownState {
  const best = fortune.slots.find((s) => s.id === fortune.bestSlotId)!
  const bestAt = fortuneMinutesToDate(fortune.fortuneDate, fortune.bestMinutes).getTime()
  const slotEnd = fortuneMinutesToDate(fortune.fortuneDate, best.endHour * 60).getTime()
  const t = now.getTime()

  if (t < bestAt) {
    return { phase: 'before', minutesLeft: Math.ceil((bestAt - t) / 60000) }
  }
  if (t < slotEnd) {
    return { phase: 'now' }
  }

  // 최적 구간이 지났으면, 아직 끝나지 않은 슬롯 중 가장 높은 것 안내
  const remaining = fortune.slots
    .filter((s) => fortuneMinutesToDate(fortune.fortuneDate, s.endHour * 60).getTime() > t)
    .sort((a, b) => b.score - a.score)
  const next = remaining[0] ?? null
  if (!next) return { phase: 'after', next: null, nextMinutesLeft: null }

  const nextStart = fortuneMinutesToDate(fortune.fortuneDate, next.startHour * 60).getTime()
  return {
    phase: 'after',
    next,
    nextMinutesLeft: nextStart > t ? Math.ceil((nextStart - t) / 60000) : 0,
  }
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}분`
  if (m === 0) return `${h}시간`
  return `${h}시간 ${m}분`
}

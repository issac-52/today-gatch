/**
 * 운세 기준일 계산 (FORTUNE_SPEC §4.1)
 * 운세 하루 = KST 06:00 ~ 다음날 06:00.
 * 기기 시간대와 무관하게 항상 KST 기준으로 계산한다.
 */

const HOUR_MS = 60 * 60 * 1000
const KST_OFFSET_HOURS = 9
export const DAY_START_HOUR = 6

/** 06시 이전이면 전날을 운세 기준일로 취급. 반환: YYYY-MM-DD */
export function getFortuneDate(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + (KST_OFFSET_HOURS - DAY_START_HOUR) * HOUR_MS)
  const y = shifted.getUTCFullYear()
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0')
  const d = String(shifted.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** 운세 기준일 00:00 KST 로부터 minutes 분 지난 실제 시각 */
export function fortuneMinutesToDate(fortuneDate: string, minutes: number): Date {
  const [y, m, d] = fortuneDate.split('-').map(Number)
  const kstMidnightUtcMs = Date.UTC(y, m - 1, d) - KST_OFFSET_HOURS * HOUR_MS
  return new Date(kstMidnightUtcMs + minutes * 60 * 1000)
}

/** 분 → "HH:mm" (24시 넘어가면 다음날 시각으로 표기) */
export function formatMinutes(minutes: number): string {
  const total = ((minutes % 1440) + 1440) % 1440
  const h = String(Math.floor(total / 60)).padStart(2, '0')
  const m = String(total % 60).padStart(2, '0')
  return `${h}:${m}`
}

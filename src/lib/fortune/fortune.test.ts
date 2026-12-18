import { describe, expect, it } from 'vitest'
import {
  calculateFortune,
  getCountdown,
  getFortuneDate,
  getVerdict,
  fortuneMinutesToDate,
  MAX_SCORE,
  MIN_SCORE,
} from './index.js'

const base = { birthdate: '1995-03-14', birthtime: null, fortuneDate: '2026-12-18' }

/** 재현 가능한 랜덤 생년월일 */
function randomBirthdate(i: number): string {
  const y = 1970 + (i % 40)
  const m = String(1 + ((i * 7) % 12)).padStart(2, '0')
  const d = String(1 + ((i * 13) % 28)).padStart(2, '0')
  return `${y}-${m}-${d}`
}

describe('calculateFortune', () => {
  it('1. 같은 입력은 항상 같은 결과', () => {
    expect(calculateFortune(base)).toEqual(calculateFortune(base))
  })

  it('2. 생년월일이 다르면 결과가 다르다', () => {
    const a = calculateFortune(base)
    const b = calculateFortune({ ...base, birthdate: '1996-07-02' })
    expect(a.slots.map((s) => s.score)).not.toEqual(b.slots.map((s) => s.score))
  })

  it('3. 모든 점수는 1~95', () => {
    for (let i = 0; i < 2000; i++) {
      const f = calculateFortune({ ...base, birthdate: randomBirthdate(i), fortuneDate: `2026-${String(1 + (i % 12)).padStart(2, '0')}-15` })
      for (const s of f.slots) {
        expect(s.score).toBeGreaterThanOrEqual(MIN_SCORE)
        expect(s.score).toBeLessThanOrEqual(MAX_SCORE)
      }
    }
  })

  it('4. 슬롯 6개, S1~S6 고정 순서', () => {
    expect(calculateFortune(base).slots.map((s) => s.id)).toEqual(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'])
  })

  it('5. bestTime은 최고 슬롯 안, 양 끝 30분 제외', () => {
    for (let i = 0; i < 500; i++) {
      const f = calculateFortune({ ...base, birthdate: randomBirthdate(i) })
      const slot = f.slots.find((s) => s.id === f.bestSlotId)!
      expect(f.bestMinutes).toBeGreaterThanOrEqual(slot.startHour * 60 + 30)
      expect(f.bestMinutes).toBeLessThanOrEqual(slot.endHour * 60 - 30)
      expect(f.bestScore).toBe(Math.max(...f.slots.map((s) => s.score)))
    }
  })

  it('6. 판정 경계값', () => {
    expect(getVerdict(70)).toBe('GO')
    expect(getVerdict(69)).toBe('SOSO')
    expect(getVerdict(45)).toBe('SOSO')
    expect(getVerdict(44)).toBe('SKIP')
  })

  it('별점은 1~5, 굿 부스트는 5~10', () => {
    for (let i = 0; i < 500; i++) {
      const f = calculateFortune({ ...base, birthdate: randomBirthdate(i) })
      for (const v of Object.values(f.luck)) {
        expect(v).toBeGreaterThanOrEqual(1)
        expect(v).toBeLessThanOrEqual(5)
      }
      expect(f.ritualBoost).toBeGreaterThanOrEqual(5)
      expect(f.ritualBoost).toBeLessThanOrEqual(10)
    }
  })

  it('출생시간을 넣으면 결과가 바뀐다', () => {
    const a = calculateFortune(base)
    const b = calculateFortune({ ...base, birthtime: '07:30' })
    expect(a.slots.map((s) => s.score)).not.toEqual(b.slots.map((s) => s.score))
  })
})

describe('getFortuneDate', () => {
  it('7. 05:59 KST는 전날, 06:00 KST는 당일', () => {
    // KST = UTC+9 → 05:59 KST = 전날 20:59 UTC
    expect(getFortuneDate(new Date('2026-10-25T20:59:00Z'))).toBe('2026-10-25')
    expect(getFortuneDate(new Date('2026-10-25T21:00:00Z'))).toBe('2026-10-26')
  })

  it('8. 기기 시간대와 무관하게 KST 기준', () => {
    // 같은 순간은 어디서 실행해도 같은 운세일
    const instant = new Date('2026-12-18T01:00:00Z') // 10:00 KST
    expect(getFortuneDate(instant)).toBe('2026-12-18')
  })

  it('자정을 넘는 슬롯의 실제 시각 계산', () => {
    // 2026-12-18 기준 26시 = 2026-12-19 02:00 KST = 2026-12-18 17:00 UTC
    expect(fortuneMinutesToDate('2026-12-18', 26 * 60).toISOString()).toBe('2026-12-18T17:00:00.000Z')
  })
})

describe('getCountdown', () => {
  const f = calculateFortune(base)
  const bestAt = fortuneMinutesToDate(f.fortuneDate, f.bestMinutes)
  const best = f.slots.find((s) => s.id === f.bestSlotId)!

  it('최적 시각 전이면 before', () => {
    const s = getCountdown(f, new Date(bestAt.getTime() - 90 * 60000))
    expect(s).toEqual({ phase: 'before', minutesLeft: 90 })
  })

  it('최적 시각~구간 끝은 now', () => {
    expect(getCountdown(f, bestAt).phase).toBe('now')
  })

  it('구간이 끝나면 after', () => {
    const end = fortuneMinutesToDate(f.fortuneDate, best.endHour * 60)
    expect(getCountdown(f, end).phase).toBe('after')
  })
})

describe('9. 판정 분포 시뮬레이션', () => {
  it('GO 40~50%, SOSO 40~45%, SKIP 8~12% 근처', () => {
    const N = 10000
    const count = { GO: 0, SOSO: 0, SKIP: 0 }
    for (let i = 0; i < N; i++) {
      const day = String(1 + (i % 28)).padStart(2, '0')
      const month = String(1 + (Math.floor(i / 28) % 12)).padStart(2, '0')
      const f = calculateFortune({
        birthdate: randomBirthdate(i * 31 + 7),
        birthtime: null,
        fortuneDate: `2026-${month}-${day}`,
      })
      count[f.verdict]++
    }
    const pct = {
      GO: (count.GO / N) * 100,
      SOSO: (count.SOSO / N) * 100,
      SKIP: (count.SKIP / N) * 100,
    }
    console.log('verdict 분포(%):', Object.fromEntries(Object.entries(pct).map(([k, v]) => [k, v.toFixed(1)])))
    // 목표 범위에 약간의 여유를 둔 검증
    expect(pct.GO).toBeGreaterThan(35)
    expect(pct.GO).toBeLessThan(55)
    expect(pct.SKIP).toBeGreaterThan(6)
    expect(pct.SKIP).toBeLessThan(15)
  })
})

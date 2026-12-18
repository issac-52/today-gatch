import { describe, expect, it } from 'vitest'
import { calculateSaju, getDayPillar } from './index.js'

describe('사주 계산', () => {
  it('일주 기준점: 2000-01-01 = 무오, 1900-01-01 = 갑술', () => {
    expect(getDayPillar('2000-01-01').name).toBe('무오')
    expect(getDayPillar('1900-01-01').name).toBe('갑술')
  })

  it('일주는 60일 주기', () => {
    expect(getDayPillar('2026-12-18').name).toBe(getDayPillar('2027-02-16').name)
    expect(getDayPillar('2026-12-18').name).not.toBe(getDayPillar('2026-12-19').name)
  })

  it('년주: 1984 = 갑자(쥐띠), 1995 = 을해(돼지띠)', () => {
    expect(calculateSaju('1984-06-01').year.name).toBe('갑자')
    const s = calculateSaju('1995-06-01')
    expect(s.year.name).toBe('을해')
    expect(s.animal).toBe('돼지')
  })

  it('입춘 전 출생은 전년도 년주', () => {
    expect(calculateSaju('1995-02-03').year.name).toBe('갑술')
    expect(calculateSaju('1995-02-04').year.name).toBe('을해')
  })

  it('월주: 갑년 입춘 직후 = 병인월, 을년 = 무인월', () => {
    expect(calculateSaju('1984-02-10').month.name).toBe('병인')
    expect(calculateSaju('1995-02-10').month.name).toBe('무인')
  })

  it('1월 소한~입춘 사이는 축월', () => {
    expect(calculateSaju('1995-01-20').month.branch).toBe('축')
    expect(calculateSaju('1995-01-03').month.branch).toBe('자')
  })

  it('시주: 갑일 자시 = 갑자시, 시간 없으면 null', () => {
    // 1900-01-01 은 갑술일
    expect(calculateSaju('1900-01-01', '00:30').hour?.name).toBe('갑자')
    expect(calculateSaju('1900-01-01', '12:00').hour?.branch).toBe('오')
    expect(calculateSaju('1900-01-01').hour).toBeNull()
  })

  it('오행 개수: 시간 없으면 6글자, 있으면 8글자', () => {
    const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0)
    expect(sum(calculateSaju('1995-03-14').elementCounts)).toBe(6)
    expect(sum(calculateSaju('1995-03-14', '07:30').elementCounts)).toBe(8)
  })

  it('같은 입력은 같은 결과', () => {
    expect(calculateSaju('1995-03-14', '07:30')).toEqual(calculateSaju('1995-03-14', '07:30'))
  })
})

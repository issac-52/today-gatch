/**
 * Claude 풀이 불러오기 + localStorage 캐시 + 로컬 fallback
 * 서버(/api/*)가 없거나(로컬 vite dev) 실패해도 화면은 항상 채워진다.
 */
import { useEffect, useState } from 'react'
import type { Fortune } from '../lib/fortune'
import { ELEMENT_FALLBACK, DAILY_FALLBACK } from './fallbackReadings'
import type { Saju } from '../lib/saju'
import type { UserProfile } from '../store/userStore'

export interface SajuReading {
  title: string
  summary: string
  personality: string
  strength: string
  caution: string
  gachaStyle: string
  luckyColor: string
  luckyItem: string
}

export interface DailyReading {
  headline: string
  fortune: string
  money: string
  love: string
  work: string
  gacha: string
  tip: string
}

export type ReadingState<T> =
  | { status: 'loading'; data: T }
  | { status: 'ready'; data: T; source: 'llm' | 'local' }

const CACHE_VERSION = 'v1'

function cacheGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function cacheSet(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 저장 실패해도 무시 */
  }
}

function profileQuery(p: UserProfile) {
  const q = new URLSearchParams({ b: p.birthdate, n: p.nickname })
  if (p.birthtime) q.set('t', p.birthtime)
  return q
}

function useReading<T>(url: string, cacheKey: string, fallback: T): ReadingState<T> {
  const [state, setState] = useState<ReadingState<T>>(() => {
    const cached = cacheGet<T>(cacheKey)
    return cached ? { status: 'ready', data: cached, source: 'llm' } : { status: 'loading', data: fallback }
  })

  useEffect(() => {
    const cached = cacheGet<T>(cacheKey)
    if (cached) {
      setState({ status: 'ready', data: cached, source: 'llm' })
      return
    }
    setState({ status: 'loading', data: fallback })
    let alive = true
    fetch(url)
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        const body = (await res.json()) as { reading: T }
        if (!alive) return
        cacheSet(cacheKey, body.reading)
        setState({ status: 'ready', data: body.reading, source: 'llm' })
      })
      .catch(() => {
        if (alive) setState({ status: 'ready', data: fallback, source: 'local' })
      })
    return () => {
      alive = false
    }
    // fallback은 url/cacheKey가 같으면 같은 값이라 의존성에서 제외
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, cacheKey])

  return state
}

export function useSajuReading(profile: UserProfile, saju: Saju): ReadingState<SajuReading> {
  const q = profileQuery(profile)
  return useReading(`/api/saju?${q}`, `tg:saju:${CACHE_VERSION}:${q}`, ELEMENT_FALLBACK(saju, profile.nickname))
}

export function useDailyReading(profile: UserProfile, fortune: Fortune): ReadingState<DailyReading> {
  const q = profileQuery(profile)
  q.set('d', fortune.fortuneDate)
  return useReading(`/api/daily?${q}`, `tg:daily:${CACHE_VERSION}:${q}`, DAILY_FALLBACK(fortune))
}

/** 지난 날짜의 일일 운세 캐시 정리 */
export function pruneOldDailyCache(currentFortuneDate: string) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k?.startsWith('tg:daily:') && !k.includes(`d=${currentFortuneDate}`)) localStorage.removeItem(k)
    }
  } catch {
    /* noop */
  }
}

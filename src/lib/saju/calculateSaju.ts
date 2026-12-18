/**
 * 간이 사주팔자 계산 — 결정론적, React/DOM 의존 없음.
 *
 * 단순화한 점 (재미용 앱이라 허용, 화면 하단에 고지):
 * - 절입일은 고정 근사값(MONTH_STARTS) 사용 → 절기 당일 전후 출생자는 월주가 하루 정도 어긋날 수 있음
 * - 출생지 경도 보정(진태양시)과 야자시 구분은 하지 않음
 */
import {
  BRANCHES,
  BRANCHES_HANJA,
  BRANCH_ANIMALS,
  BRANCH_ELEMENTS,
  ELEMENTS,
  MONTH_STARTS,
  STEMS,
  STEMS_HANJA,
  STEM_ELEMENTS,
  type Element,
} from './constants.js'

export interface Pillar {
  stem: string
  branch: string
  hanja: string
  stemElement: Element
  branchElement: Element
  /** "을해" 처럼 */
  name: string
}

export interface Saju {
  year: Pillar
  month: Pillar
  day: Pillar
  hour: Pillar | null
  /** 일간(나를 나타내는 글자) */
  dayMaster: { stem: string; element: Element }
  /** 띠 */
  animal: string
  elementCounts: Record<Element, number>
  strongest: Element
  weakest: Element
}

const mod = (n: number, m: number) => ((n % m) + m) % m

function pillar(stemIdx: number, branchIdx: number): Pillar {
  const s = mod(stemIdx, 10)
  const b = mod(branchIdx, 12)
  return {
    stem: STEMS[s],
    branch: BRANCHES[b],
    hanja: STEMS_HANJA[s] + BRANCHES_HANJA[b],
    stemElement: STEM_ELEMENTS[s],
    branchElement: BRANCH_ELEMENTS[b],
    name: STEMS[s] + BRANCHES[b],
  }
}

function parseYmd(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number)
  return { y, m, d }
}

/** 2000-01-01 = 무오일(戊午, stem 4, branch 6) 기준 */
export function dayPillarIndex(ymd: string): { stem: number; branch: number } {
  const { y, m, d } = parseYmd(ymd)
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2000, 0, 1)) / 86400000)
  return { stem: mod(4 + days, 10), branch: mod(6 + days, 12) }
}

export function getDayPillar(ymd: string): Pillar {
  const { stem, branch } = dayPillarIndex(ymd)
  return pillar(stem, branch)
}

/** 입춘 이전이면 전년도 */
function sajuYear(y: number, m: number, d: number): number {
  const [im, id] = MONTH_STARTS[0]
  return m < im || (m === im && d < id) ? y - 1 : y
}

/** 0=인월 … 11=축월 */
function monthIndex(m: number, d: number): number {
  // 양력 날짜를 "입춘 기준 연중 순서"로 비교
  const key = (mm: number, dd: number) => (mm < 2 || (mm === 2 && dd < MONTH_STARTS[0][1]) ? mm + 12 : mm) * 100 + dd
  const k = key(m, d)
  let idx = 0
  for (let i = 0; i < 12; i++) {
    const [sm, sd] = MONTH_STARTS[i]
    if (k >= key(sm, sd)) idx = i
  }
  return idx
}

export function calculateSaju(birthdate: string, birthtime?: string | null): Saju {
  const { y, m, d } = parseYmd(birthdate)

  // 년주: 1984 = 갑자
  const sy = sajuYear(y, m, d)
  const yearStem = mod(sy - 4, 10)
  const year = pillar(yearStem, sy - 4)

  // 월주: 갑·기년 → 병인월 시작
  const mi = monthIndex(m, d)
  const firstMonthStem = mod((yearStem % 5) * 2 + 2, 10)
  const month = pillar(firstMonthStem + mi, 2 + mi)

  // 일주
  const di = dayPillarIndex(birthdate)
  const day = pillar(di.stem, di.branch)

  // 시주: 자시 23~01시
  let hour: Pillar | null = null
  if (birthtime && /^\d{2}:\d{2}$/.test(birthtime)) {
    const h = Number(birthtime.slice(0, 2))
    const hb = mod(Math.floor((h + 1) / 2), 12)
    const firstHourStem = mod((di.stem % 5) * 2, 10)
    hour = pillar(firstHourStem + hb, hb)
  }

  const elementCounts = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>
  for (const p of [year, month, day, hour]) {
    if (!p) continue
    elementCounts[p.stemElement]++
    elementCounts[p.branchElement]++
  }
  const sorted = [...ELEMENTS].sort((a, b) => elementCounts[b] - elementCounts[a])

  return {
    year,
    month,
    day,
    hour,
    dayMaster: { stem: day.stem, element: day.stemElement },
    animal: BRANCH_ANIMALS[mod(sy - 4, 12)],
    elementCounts,
    strongest: sorted[0],
    weakest: sorted[sorted.length - 1],
  }
}

/**
 * 오늘의 운세 점수 계산 (FORTUNE_SPEC §4)
 * 원칙: 숫자는 코드가 정한다. 같은 입력 → 항상 같은 결과.
 *
 * ⚠️ RNG 호출 순서를 바꾸면 모든 유저의 결과가 바뀐다.
 *    로직을 바꿀 땐 ALGORITHM_VERSION 을 올릴 것.
 */
import { createRng } from './seededRandom.js'
import { formatMinutes } from './fortuneDate.js'
import { FALLBACK_TEXTS, FALLBACK_TIPS } from './fallbackTexts.js'
import type { Fortune, FortuneInput, SlotId, TimeSlot, Verdict } from './types.js'

export const ALGORITHM_VERSION = 1

export const MIN_SCORE = 1
export const MAX_SCORE = 95

export const GO_THRESHOLD = 70
export const SOSO_THRESHOLD = 45

const SLOT_DEFS: ReadonlyArray<Omit<TimeSlot, 'score'>> = [
  { id: 'S1', label: '06-10', startHour: 6, endHour: 10 },
  { id: 'S2', label: '10-14', startHour: 10, endHour: 14 },
  { id: 'S3', label: '14-18', startHour: 14, endHour: 18 },
  { id: 'S4', label: '18-22', startHour: 18, endHour: 22 },
  { id: 'S5', label: '22-02', startHour: 22, endHour: 26 },
  { id: 'S6', label: '02-06', startHour: 26, endHour: 30 },
]

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export function getVerdict(bestScore: number): Verdict {
  if (bestScore >= GO_THRESHOLD) return 'GO'
  if (bestScore >= SOSO_THRESHOLD) return 'SOSO'
  return 'SKIP'
}

export function buildSeed({ birthdate, birthtime, fortuneDate }: FortuneInput): string {
  return `${birthdate}|${birthtime ?? ''}|${fortuneDate}`
}

export function calculateFortune(input: FortuneInput): Fortune {
  const seed = buildSeed(input)
  const rng = createRng(seed)

  // 1) 그날의 기본 컨디션 → "쉬는 날"이 자연스럽게 생기게 함
  const dayBase = 25 + rng() * 55 // 25 ~ 80

  // 2) 슬롯별 편차
  const slots: TimeSlot[] = SLOT_DEFS.map((def) => {
    const jitter = (rng() - 0.5) * 40 // -20 ~ +20
    return { ...def, score: clamp(Math.round(dayBase + jitter), MIN_SCORE, MAX_SCORE) }
  })

  // 3) 최고 슬롯 (동점이면 앞 슬롯)
  const best = slots.reduce((acc, s) => (s.score > acc.score ? s : acc), slots[0])

  // 4) 구간 내 구체적 시각: 30분 단위, 양 끝 30분 제외
  const steps = (best.endHour - best.startHour) * 2 - 2
  const offset = 1 + Math.floor(rng() * steps)
  const bestMinutes = best.startHour * 60 + offset * 30

  const verdict = getVerdict(best.score)

  // 5) 카테고리 별점 / 굿 부스트 — 별도 RNG (점수 수열 불변)
  const catRng = createRng(`${seed}|luck`)
  const stars = () => 1 + Math.floor(catRng() * 5)
  const luck = {
    total: clamp(Math.ceil(best.score / 19), 1, 5),
    money: stars(),
    love: stars(),
    work: stars(),
  }
  const ritualBoost = 5 + Math.floor(createRng(`${seed}|gut`)() * 6) // 5~10

  // 6) 문구 선택은 별도 RNG — 점수 수열에 영향 주지 않도록
  const textRng = createRng(`${seed}|text`)
  const texts = FALLBACK_TEXTS[verdict]
  const tips = FALLBACK_TIPS[verdict]

  return {
    algorithmVersion: ALGORITHM_VERSION,
    fortuneDate: input.fortuneDate,
    slots,
    bestSlotId: best.id as SlotId,
    bestMinutes,
    bestTime: formatMinutes(bestMinutes),
    bestScore: best.score,
    verdict,
    luck,
    ritualBoost,
    text:texts[Math.floor(textRng() * texts.length)],
    tip: tips[Math.floor(textRng() * tips.length)],
    source: 'local',
  }
}

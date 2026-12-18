export type Verdict = 'GO' | 'SOSO' | 'SKIP'

export type LuckCategory = 'total' | 'money' | 'love' | 'work'

export const LUCK_LABELS: Record<LuckCategory, string> = {
  total: '총운',
  money: '금전운',
  love: '애정운',
  work: '일·공부운',
}

export type SlotId ='S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6'

export interface TimeSlot {
  id: SlotId
  /** 표시용 라벨, 예: "06-10" */
  label: string
  /** 운세 기준일 00:00 KST 기준 시작/끝 (시간). S5=22~26, S6=26~30 */
  startHour: number
  endHour: number
  /** 1~95 정수. 100은 절대 없음 */
  score: number
}

export interface FortuneInput {
  birthdate: string // YYYY-MM-DD
  birthtime?: string | null // HH:mm
  fortuneDate: string // YYYY-MM-DD (getFortuneDate 결과)
}

export interface Fortune {
  algorithmVersion: number
  fortuneDate: string
  slots: TimeSlot[]
  bestSlotId: SlotId
  /** 운세 기준일 00:00 KST 로부터 분 단위 (24시 넘을 수 있음) */
  bestMinutes: number
  /** "HH:mm" */
  bestTime: string
  bestScore: number
  verdict: Verdict
  /** 카테고리별 별점 1~5 (총운은 bestScore에서 파생) */
  luck: Record<LuckCategory, number>
  /** 굿 성공 시 시각적 부스트 +% (5~10) */
  ritualBoost: number
  text: string
  tip: string
  source: 'local' | 'llm'
}

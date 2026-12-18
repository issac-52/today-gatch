export type Verdict = 'GO' | 'SOSO' | 'SKIP'

export type SlotId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6'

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
  text: string
  tip: string
  source: 'local' | 'llm'
}

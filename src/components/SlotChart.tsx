import type { SlotId, TimeSlot, Verdict } from '../lib/fortune'

interface Props {
  slots: TimeSlot[]
  bestSlotId: SlotId
  verdict: Verdict
  currentSlotId?: SlotId | null
  boost?: number
}

/** 시간대별 확률 — 도트 게이지 막대 */
export function SlotChart({ slots, bestSlotId, verdict, currentSlotId, boost = 0 }: Props) {
  const muted = verdict === 'SKIP'

  return (
    <div className="flex h-44 items-end gap-2" role="img" aria-label="시간대별 뽑기 운 점수">
      {slots.map((s) => {
        const isBest = s.id === bestSlotId
        const isNow = s.id === currentSlotId
        const score = isBest ? Math.min(95, s.score + boost) : s.score
        const color = isBest && !muted ? 'bg-gold' : muted ? 'bg-[#4a3f66]' : 'bg-violet'
        return (
          <div key={s.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className={`text-[11px] tabular-nums ${isBest && !muted ? 'text-gold' : 'text-ink-dim'}`}>{score}</span>
            <div
              className={`seg-bar w-full ${color} shadow-[0_-3px_0_#0a0712,-3px_0_0_#0a0712,3px_0_0_#0a0712] ${
                isBest && !muted ? 'drop-shadow-[0_0_8px_rgba(255,207,74,.6)]' : ''
              }`}
              style={{ height: `${Math.max(6, score)}%` }}
            />
            <span className={`mt-1 text-[11px] tabular-nums ${isNow ? 'text-lucky' : 'text-ink-faint'}`}>
              {isNow ? '▶' : ''}
              {s.label.slice(0, 2)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

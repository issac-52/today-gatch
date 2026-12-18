import type { SlotId, TimeSlot, Verdict } from '../lib/fortune'

interface Props {
  slots: TimeSlot[]
  bestSlotId: SlotId
  verdict: Verdict
  /** 지금 시각이 속한 슬롯 (강조 테두리) */
  currentSlotId?: SlotId | null
}

/** 시간대별 확률 막대그래프 */
export function SlotChart({ slots, bestSlotId, verdict, currentSlotId }: Props) {
  const muted = verdict === 'SKIP'

  return (
    <div className="flex h-44 items-end gap-2" role="img" aria-label="시간대별 뽑기 운 점수">
      {slots.map((s) => {
        const isBest = s.id === bestSlotId && !muted
        const isNow = s.id === currentSlotId
        return (
          <div key={s.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className={`text-xs tabular-nums ${isBest ? 'font-bold text-gold' : 'text-ink-dim'}`}>
              {s.score}
            </span>
            <div
              className={`w-full rounded-t-md transition-all duration-700 ${
                isBest ? 'bg-gradient-to-t from-gold/60 to-gold shadow-[0_0_18px_rgba(200,169,75,.45)]' : muted ? 'bg-white/10' : 'bg-violet/70'
              } ${isNow ? 'outline outline-2 outline-offset-2 outline-lucky/70' : ''}`}
              style={{ height: `${Math.max(4, s.score)}%` }}
            />
            <span className={`text-[11px] tabular-nums ${isNow ? 'text-lucky' : 'text-ink-faint'}`}>
              {s.label.slice(0, 2)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

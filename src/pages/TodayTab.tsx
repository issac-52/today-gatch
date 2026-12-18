import { useState } from 'react'
import { NpcDialog } from '../components/NpcDialog'
import { PixelSprite } from '../components/pixel/PixelSprite'
import { capsule, GACHA_MACHINE } from '../components/pixel/sprites'
import { SlotChart } from '../components/SlotChart'
import { Stars } from '../components/Stars'
import { useTodayFortune } from '../hooks/useTodayFortune'
import {
  formatDuration,
  fortuneMinutesToDate,
  getCountdown,
  LUCK_LABELS,
  type Fortune,
  type LuckCategory,
  type Verdict,
} from '../lib/fortune'
import { useDailyReading } from '../services/reading'
import { sfx } from '../services/sfx'
import { useGameStore } from '../store/gameStore'
import type { UserProfile } from '../store/userStore'

const RARITY: Record<Verdict, { grade: string; name: string; color: string; frame: string; text: string }> = {
  GO: { grade: 'SSR', name: '대길', color: '#ffcf4a', frame: 'from-[#ffcf4a] via-[#ff8fd1] to-[#4ee6c8]', text: 'text-gold' },
  SOSO: { grade: 'SR', name: '중길', color: '#b07cff', frame: 'from-[#b07cff] to-[#5ab8ff]', text: 'text-[#c9a6ff]' },
  SKIP: { grade: 'R', name: '휴식', color: '#8a80a8', frame: 'from-[#6d6390] to-[#3a2f55]', text: 'text-ink-dim' },
}

type Phase = 'idle' | 'shaking' | 'drop' | 'flash'

/* ───────── 뽑기 전: 가챠 기계 ───────── */
function GachaMachine({ verdict, onDone }: { verdict: Verdict; onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const capsuleColor = RARITY[verdict].color

  const pull = () => {
    if (phase !== 'idle') return
    sfx.rattle()
    setPhase('shaking')
    window.setTimeout(() => setPhase('drop'), 1300)
    window.setTimeout(() => {
      setPhase('flash')
      sfx.reveal(verdict)
    }, 2400)
    window.setTimeout(onDone, 2900)
  }

  return (
    <section className="relative flex flex-col items-center pt-4">
      <NpcDialog text="오늘의 운이 이 안에 들어 있어요. 손잡이를 돌려서 하나 뽑아봐요!" />

      <div className="relative mt-8 flex flex-col items-center">
        <div className={phase === 'shaking' ? 'anim-shake' : 'anim-bob'}>
          <PixelSprite sprite={GACHA_MACHINE} scale={9} title="운세 뽑기 기계" />
        </div>
        {(phase === 'drop' || phase === 'flash') && (
          <div className="anim-capsule-drop absolute bottom-2 left-1/2 -translate-x-1/2">
            <PixelSprite sprite={capsule(capsuleColor)} scale={6} />
          </div>
        )}
      </div>

      {phase === 'flash' && <div className="anim-flash pointer-events-none fixed inset-0 z-40 bg-white" />}

      <button onClick={pull} disabled={phase !== 'idle'} className="px-btn mt-8 w-full text-xl">
        {phase === 'idle' ? '🎰 오늘의 운 뽑기! (1/1)' : '두근두근...'}
      </button>
      <p className="mt-3 text-xs text-ink-faint">하루에 한 번, 아침 6시에 충전돼요</p>
    </section>
  )
}

/* ───────── 뽑은 후: 결과 ───────── */
function Countdown({ fortune, now }: { fortune: Fortune; now: Date }) {
  if (fortune.verdict === 'SKIP') return <p className="text-sm text-ink-dim">오늘은 재화를 모으는 날</p>
  const c = getCountdown(fortune, now)
  if (c.phase === 'before') return <p className="text-sm text-ink-dim">최적 시간까지 <span className="text-ink">{formatDuration(c.minutesLeft)}</span></p>
  if (c.phase === 'now') return <p className="anim-blink text-sm text-lucky">▶ 지금이 최적 시간대!</p>
  if (!c.next) return <p className="text-sm text-ink-dim">곧 새로운 운이 충전돼요 (06시)</p>
  return (
    <p className="text-sm text-ink-dim">
      최적 시간 지남 · 다음 {c.next.label}시 {c.next.score}%{c.nextMinutesLeft ? ` (${formatDuration(c.nextMinutesLeft)} 후)` : ''}
    </p>
  )
}

function currentSlotId(f: Fortune, now: Date) {
  const t = now.getTime()
  return (
    f.slots.find(
      (s) =>
        fortuneMinutesToDate(f.fortuneDate, s.startHour * 60).getTime() <= t &&
        t < fortuneMinutesToDate(f.fortuneDate, s.endHour * 60).getTime(),
    )?.id ?? null
  )
}

export function TodayTab({ profile, onGoGut }: { profile: UserProfile; onGoGut: () => void }) {
  const { now, fortuneDate, fortune, pulled, ritualDone, boost, displayScore } = useTodayFortune(profile)
  const markPulled = useGameStore((s) => s.markPulled)
  const reading = useDailyReading(profile, fortune)
  const r = RARITY[fortune.verdict]
  const [, mm, dd] = fortuneDate.split('-')

  if (!pulled) return <GachaMachine verdict={fortune.verdict} onDone={() => markPulled(fortuneDate)} />

  const rd = reading.data
  const loading = reading.status === 'loading'

  return (
    <div className="space-y-5 pt-3">
      {/* 등급 카드 */}
      <section className="anim-pop-in relative p-[6px]">
        <div
          aria-hidden
          className={`absolute inset-0 bg-gradient-to-br ${r.frame} ${fortune.verdict === 'GO' ? 'anim-rainbow' : ''}`}
        />
        <div className="relative overflow-hidden bg-[#140d24] p-5">
          {fortune.verdict === 'GO' &&
            [12, 70, 40, 88].map((left, i) => (
              <span
                key={i}
                className="anim-sparkle absolute text-gold"
                style={{ left: `${left}%`, top: `${15 + i * 18}%`, animationDelay: `${i * 0.35}s` }}
              >
                ✦
              </span>
            ))}
          <div className="flex items-start justify-between">
            <div>
              <span className={`font-[family-name:var(--font-pixel-big)] text-3xl ${r.text}`}>{r.grade}</span>
              <span className="ml-2 text-lg">{r.name}</span>
            </div>
            <span className="px-chip text-ink-dim">
              {Number(mm)}/{Number(dd)}
            </span>
          </div>

          <p className="mt-3 text-lg leading-snug">{loading ? <span className="text-ink-faint">...</span> : rd.headline}</p>

          {fortune.verdict === 'SKIP' ? (
            <div className="mt-4">
              <p className="font-[family-name:var(--font-pixel-big)] text-4xl">오늘은 휴식</p>
              <p className="mt-1 text-sm text-ink-dim">최고 시간대도 {displayScore}%에 그쳐요</p>
            </div>
          ) : (
            <div className="mt-4">
              <p className="text-xs text-ink-dim">
                ⏰ 오늘의 픽업 타임 {fortune.bestMinutes >= 1440 && <span className="text-lucky">(다음날 새벽)</span>}
              </p>
              <div className="mt-1 flex items-end gap-3">
                <span className={`font-[family-name:var(--font-pixel-big)] text-6xl tabular-nums ${r.text}`}>{fortune.bestTime}</span>
                <span className="mb-1 text-2xl tabular-nums">{displayScore}%</span>
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Countdown fortune={fortune} now={now} />
            {ritualDone && <span className="px-chip !bg-[#3d1d1d] text-coral">🔔 굿 효과 +{boost}%</span>}
          </div>
        </div>
      </section>

      {/* 도사의 한마디 */}
      <div className="anim-rise" style={{ animationDelay: '0.2s' }}>
        <NpcDialog text={rd.fortune} loading={loading} loadingText="오늘의 기운을 읽는 중" />
      </div>

      {/* 운세 스탯 */}
      <section className="px-box anim-rise p-4" style={{ animationDelay: '0.35s' }}>
        <h2 className="mb-3 text-gold">▣ 오늘의 스탯</h2>
        <ul className="space-y-3">
          {(Object.keys(LUCK_LABELS) as LuckCategory[]).map((k) => (
            <li key={k}>
              <div className="flex items-center justify-between">
                <span>{LUCK_LABELS[k]}</span>
                <Stars value={fortune.luck[k]} />
              </div>
              {k !== 'total' && (
                <p className="font-body mt-1 text-[13px] text-ink-dim">{loading ? '...' : rd[k as 'money' | 'love' | 'work']}</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* 가챠 조언 + 그래프 */}
      <section className="px-box anim-rise p-4" style={{ animationDelay: '0.5s' }}>
        <h2 className="mb-1 text-gold">▣ 시간대별 뽑기 운</h2>
        <p className="font-body mb-4 text-[13px] text-ink-dim">{loading ? '...' : rd.gacha}</p>
        <SlotChart
          slots={fortune.slots}
          bestSlotId={fortune.bestSlotId}
          verdict={fortune.verdict}
          currentSlotId={currentSlotId(fortune, now)}
          boost={boost}
        />
      </section>

      {/* 행운 팁 + 굿 유도 */}
      <section className="px-box anim-rise p-4" style={{ animationDelay: '0.65s' }}>
        <p className="text-sm">
          <span className="text-lucky">✦ 행운 행동</span> {loading ? '...' : rd.tip}
        </p>
        {!ritualDone && (
          <button onClick={onGoGut} className="px-btn px-btn-red mt-4 w-full">
            🔔 굿 하고 운 올리기 (+{fortune.ritualBoost}%)
          </button>
        )}
      </section>

      <p className="pb-2 text-center text-[11px] text-ink-faint">
        재미로 봐주세요. 가챠는 결국 운입니다.
        {reading.status === 'ready' && reading.source === 'local' && ' · 오프라인 풀이'}
      </p>
    </div>
  )
}

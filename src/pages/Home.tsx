import { useMemo } from 'react'
import { SlotChart } from '../components/SlotChart'
import { useNow } from '../hooks/useNow'
import {
  calculateFortune,
  formatDuration,
  formatMinutes,
  fortuneMinutesToDate,
  getCountdown,
  getFortuneDate,
  type Fortune,
} from '../lib/fortune'
import { useUserStore, type UserProfile } from '../store/userStore'

const VERDICT_COPY = {
  GO: { badge: '뽑아도 좋은 날', tone: 'text-gold border-gold/50 bg-gold/10' },
  SOSO: { badge: '무난한 날', tone: 'text-ink border-white/20 bg-white/5' },
  SKIP: { badge: '쉬는 날', tone: 'text-coral border-coral/40 bg-coral/10' },
} as const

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

function CountdownLine({ fortune, now }: { fortune: Fortune; now: Date }) {
  if (fortune.verdict === 'SKIP') return null
  const c = getCountdown(fortune, now)
  if (c.phase === 'before') {
    return (
      <p className="text-sm text-ink-dim">
        최적 시간까지 <span className="font-semibold text-ink">{formatDuration(c.minutesLeft)}</span>
      </p>
    )
  }
  if (c.phase === 'now') {
    return <p className="animate-pulse text-sm font-semibold text-lucky">지금이 최적 시간대예요</p>
  }
  if (!c.next) return <p className="text-sm text-ink-dim">오늘의 운세가 곧 바뀌어요 (06시)</p>
  return (
    <p className="text-sm text-ink-dim">
      최적 시간이 지났어요 · 다음은 <span className="text-ink">{c.next.label}시</span> ({c.next.score}%)
      {c.nextMinutesLeft ? ` · ${formatDuration(c.nextMinutesLeft)} 후` : ' · 지금'}
    </p>
  )
}

export function Home({ profile }: { profile: UserProfile }) {
  const reset = useUserStore((s) => s.reset)
  const now = useNow()
  const fortuneDate = getFortuneDate(now)

  // 운세 기준일이 바뀌면(06시) 자동 재계산
  const fortune = useMemo(
    () => calculateFortune({ birthdate: profile.birthdate, birthtime: profile.birthtime, fortuneDate }),
    [profile.birthdate, profile.birthtime, fortuneDate],
  )
  const copy = VERDICT_COPY[fortune.verdict]
  const [, mm, dd] = fortuneDate.split('-')

  return (
    <main className="px-5 pb-12 pt-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.3em] text-gold/80">TODAY'S PICKUP</p>
          <h1 className="mt-1 text-xl font-bold">
            안녕하세요, <span className="text-gold">{profile.nickname}</span>님
          </h1>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-ink-dim tabular-nums">
          {Number(mm)}월 {Number(dd)}일의 운
        </span>
      </header>

      {/* 메인 카드 */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 ${
          fortune.verdict === 'GO' ? 'border-gold/40 bg-gradient-to-br from-violet/40 via-surface to-surface' : 'border-white/10 bg-surface'
        }`}
      >
        {fortune.verdict === 'GO' && (
          <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gold/20 blur-3xl" />
        )}
        <span className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${copy.tone}`}>{copy.badge}</span>

        {fortune.verdict === 'SKIP' ? (
          <div className="py-6">
            <p className="text-4xl font-black">오늘은 쉬어가요</p>
            <p className="mt-2 text-sm text-ink-dim">가장 높은 시간대도 {fortune.bestScore}%에 그쳐요</p>
          </div>
        ) : (
          <div className="py-5">
            <p className="text-sm text-ink-dim">
              오늘 당신의 시간
              {fortune.bestMinutes >= 24 * 60 && <span className="ml-2 text-xs text-lucky">내일 새벽</span>}
            </p>
            <div className="mt-1 flex items-end gap-3">
              <span className={`text-6xl font-black tabular-nums ${fortune.verdict === 'GO' ? 'text-gold' : 'text-ink'}`}>
                {fortune.bestTime}
              </span>
              <span className="mb-2 text-2xl font-bold tabular-nums text-ink">{fortune.bestScore}%</span>
            </div>
            <div className="mt-3">
              <CountdownLine fortune={fortune} now={now} />
            </div>
          </div>
        )}

        <p className="mt-2 border-t border-white/10 pt-4 leading-relaxed text-ink/90">{fortune.text}</p>
        <p className="mt-3 text-sm text-gold/90">✦ {fortune.tip}</p>
      </section>

      {/* 그래프 */}
      <section className="mt-6 rounded-3xl border border-white/10 bg-surface p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-semibold">시간대별 뽑기 운</h2>
          <span className="text-xs text-ink-faint">06시 기준 하루</span>
        </div>
        <SlotChart
          slots={fortune.slots}
          bestSlotId={fortune.bestSlotId}
          verdict={fortune.verdict}
          currentSlotId={currentSlotId(fortune, now)}
        />
      </section>

      {/* 다음 단계 기능 자리 */}
      <section className="mt-6 grid grid-cols-2 gap-3">
        <button disabled className="btn-ghost !py-4 text-sm" title="준비 중">
          🔥 굿 하러 가기
          <span className="block text-[11px] text-ink-faint">준비 중</span>
        </button>
        <button disabled className="btn-ghost !py-4 text-sm" title="준비 중">
          🎵 행운의 노래
          <span className="block text-[11px] text-ink-faint">준비 중</span>
        </button>
      </section>

      <footer className="mt-10 space-y-3 text-center">
        <p className="text-xs text-ink-faint">재미로 봐주세요. 가챠는 결국 운입니다.</p>
        <p className="text-[11px] text-ink-faint/70">
          {profile.birthdate}
          {profile.birthtime ? ` ${profile.birthtime}` : ''} · 최적 {formatMinutes(fortune.bestMinutes)} · v{fortune.algorithmVersion}
        </p>
        <button
          onClick={() => {
            if (confirm('입력한 정보를 지우고 처음부터 다시 할까요?')) reset()
          }}
          className="text-xs text-ink-faint underline underline-offset-4"
        >
          정보 다시 입력하기
        </button>
      </footer>
    </main>
  )
}

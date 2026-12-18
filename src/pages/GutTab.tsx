import { useEffect, useRef, useState } from 'react'
import { NpcDialog } from '../components/NpcDialog'
import { MudangSprite } from '../components/MudangSprite'
import { useTodayFortune } from '../hooks/useTodayFortune'
import { sfx } from '../services/sfx'
import { useGameStore } from '../store/gameStore'
import type { UserProfile } from '../store/userStore'

const GOAL = 100
const PER_TAP = 7
const DECAY_PER_SEC = 12

interface Paper {
  id: number
  dx: number
  dy: number
  rot: number
}

interface Popup {
  id: number
  text: string
  x: number
}

const SHOUTS = ['얼씨구!', '좋다!', '둥!', '딸랑~', '신명난다!', '복 들어와라!', '절씨구!']

export function GutTab({ profile, onDone }: { profile: UserProfile; onDone: () => void }) {
  const { fortuneDate, fortune, ritualDone } = useTodayFortune(profile)
  const markRitual = useGameStore((s) => s.markRitual)
  const [gauge, setGauge] = useState(0)
  const [frame, setFrame] = useState(0)
  const [papers, setPapers] = useState<Paper[]>([])
  const [popups, setPopups] = useState<Popup[]>([])
  const [success, setSuccess] = useState(false)
  const idRef = useRef(0)
  const started = gauge > 0

  // 게이지가 천천히 빠짐 → 연타 유도
  useEffect(() => {
    if (ritualDone || success || gauge <= 0) return
    const id = window.setInterval(() => setGauge((g) => Math.max(0, g - DECAY_PER_SEC / 10)), 100)
    return () => window.clearInterval(id)
  }, [ritualDone, success, gauge])

  // 굿 완료 후에도 무당은 계속 신나게
  useEffect(() => {
    if (!ritualDone && !success) return
    const id = window.setInterval(() => setFrame((f) => 1 - f), 380)
    return () => window.clearInterval(id)
  }, [ritualDone, success])

  const tap = () => {
    if (ritualDone || success) return
    const tapNo = ++idRef.current
    if (tapNo % 3 === 0) sfx.bell()
    else sfx.drum()
    setFrame((f) => 1 - f)

    const newPapers = Array.from({ length: 3 }, (_, i) => ({
      id: tapNo * 10 + i,
      dx: Math.round((Math.random() - 0.3) * 140),
      dy: Math.round(-40 - Math.random() * 90),
      rot: Math.round((Math.random() - 0.5) * 540),
    }))
    setPapers((p) => [...p.slice(-18), ...newPapers])
    if (tapNo % 2 === 0) {
      setPopups((p) => [
        ...p.slice(-4),
        { id: tapNo, text: SHOUTS[tapNo % SHOUTS.length], x: 15 + Math.round(Math.random() * 60) },
      ])
    }

    setGauge((g) => {
      const next = Math.min(GOAL, g + PER_TAP)
      if (next >= GOAL) {
        window.setTimeout(() => {
          setSuccess(true)
          sfx.success()
          markRitual(fortuneDate)
        }, 150)
      }
      return next
    })
  }

  const done = ritualDone || success
  const message = done
    ? `굿 성공! 오늘의 픽업 확률이 +${fortune.ritualBoost}% 올라갔어요. 신령님이 보고 계셔요~`
    : started
      ? '좋아요, 더 빠르게! 신명 게이지를 끝까지 채워요!'
      : '어이쿠, 오늘 기운이 좀 막혔네요. 제가 한 판 놀아볼 테니 화면을 연타해서 신명을 올려줘요!'

  return (
    <div className="space-y-5 pt-3">
      <NpcDialog speaker="꼬마 무당" text={message} key={done ? 'done' : started ? 'go' : 'idle'} />

      {/* 무대 */}
      <section
        onPointerDown={tap}
        className="px-box relative flex h-80 touch-manipulation select-none items-end justify-center overflow-hidden !bg-gradient-to-b from-[#2a1640] to-[#4a2363] pb-8"
        role="button"
        aria-label="연타해서 굿하기"
      >
        {/* 오방색 천 */}
        <div className="absolute inset-x-0 top-0 flex h-10">
          {['#2f5fd0', '#e0394b', '#ffcf4a', '#ffffff', '#1a1220'].map((c, i) => (
            <div key={i} className="flex-1" style={{ background: c, clipPath: 'polygon(0 0,100% 0,100% 60%,50% 100%,0 60%)' }} />
          ))}
        </div>
        {/* 바닥 */}
        <div className="absolute inset-x-0 bottom-0 h-8 bg-[#3a1d2e] shadow-[inset_0_4px_0_#5c2c45]" />

        {/* 촛불 */}
        {[10, 82].map((left) => (
          <div key={left} className="absolute bottom-8" style={{ left: `${left}%` }}>
            <div className="anim-blink mx-auto h-3 w-2 bg-gold" style={{ animationDuration: '0.6s' }} />
            <div className="h-8 w-4 bg-[#fff6e5] shadow-[inset_-4px_0_0_#d9d0c0]" />
          </div>
        ))}

        <div className={`relative z-10 ${done ? 'anim-bob' : ''}`}>
          <MudangSprite frame={frame} scale={7} />
        </div>

        {/* 흩날리는 종이 */}
        {papers.map((p) => (
          <span
            key={p.id}
            className="anim-paper pointer-events-none absolute bottom-40 left-[58%] z-20 h-3 w-1.5 bg-white"
            style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--rot': `${p.rot}deg` } as React.CSSProperties}
            onAnimationEnd={() => setPapers((ps) => ps.filter((x) => x.id !== p.id))}
          />
        ))}
        {popups.map((p) => (
          <span
            key={p.id}
            className="anim-float-up pointer-events-none absolute top-16 z-20 text-lg text-gold drop-shadow-[2px_2px_0_#1a1220]"
            style={{ left: `${p.x}%` }}
            onAnimationEnd={() => setPopups((ps) => ps.filter((x) => x.id !== p.id))}
          >
            {p.text}
          </span>
        ))}

        {!started && !done && (
          <span className="anim-blink absolute bottom-10 z-20 text-sm text-ink">▼ 여기를 연타! ▼</span>
        )}
        {success && <div className="anim-flash pointer-events-none absolute inset-0 z-30 bg-gold" />}
      </section>

      {/* 신명 게이지 */}
      <section className="px-box p-4">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gold">신명 게이지</span>
          <span className="tabular-nums">{done ? 'MAX' : `${Math.floor(gauge)}%`}</span>
        </div>
        <div className="h-6 bg-[#0e0a19] shadow-[inset_0_3px_0_rgba(0,0,0,.6)]">
          <div
            className="seg-bar h-full bg-gradient-to-r from-coral via-gold to-lucky transition-[width] duration-100"
            style={{ width: `${done ? 100 : gauge}%` }}
          />
        </div>
        {done ? (
          <button onClick={onDone} className="px-btn mt-4 w-full">
            올라간 운 확인하기 ▶
          </button>
        ) : (
          <p className="mt-3 text-xs text-ink-faint">하루 한 번 · 성공하면 오늘의 최고 확률 +{fortune.ritualBoost}%</p>
        )}
      </section>

      <p className="pb-2 text-center text-[11px] text-ink-faint">
        진짜 굿은 아니고 기분 내기용이에요. 실제 게임 확률엔 영향이 없어요 :)
      </p>
    </div>
  )
}

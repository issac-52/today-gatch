import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { useUserStore, type UserProfile } from '../store/userStore'
import { GutTab } from './GutTab'
import { SajuTab } from './SajuTab'
import { TodayTab } from './TodayTab'

type Tab = 'today' | 'saju' | 'gut'

const TABS: Array<{ id: Tab; icon: string; label: string }> = [
  { id: 'today', icon: '🔮', label: '오늘의 운' },
  { id: 'saju', icon: '📜', label: '사주팔자' },
  { id: 'gut', icon: '🔔', label: '굿 하기' },
]

export function MainScreen({ profile }: { profile: UserProfile }) {
  const [tab, setTab] = useState<Tab>('today')
  const reset = useUserStore((s) => s.reset)
  const soundOn = useGameStore((s) => s.soundOn)
  const toggleSound = useGameStore((s) => s.toggleSound)

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-night/90 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-gold">Lv.1</span>
          <span className="max-w-[9em] truncate">{profile.nickname}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={toggleSound} className="px-chip !text-sm" aria-label={soundOn ? '소리 끄기' : '소리 켜기'}>
            {soundOn ? '♪ ON' : '♪ OFF'}
          </button>
          <button
            onClick={() => {
              if (confirm('입력한 정보를 지우고 처음부터 다시 할까요?')) reset()
            }}
            className="px-chip !text-sm"
          >
            ⚙ 리셋
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 pb-28 pt-2">
        {tab === 'today' && <TodayTab profile={profile} onGoGut={() => setTab('gut')} />}
        {tab === 'saju' && <SajuTab profile={profile} />}
        {tab === 'gut' && <GutTab profile={profile} onDone={() => setTab('today')} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md px-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="px-box !bg-[#0e0a19] grid grid-cols-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-0.5 py-2 text-xs ${tab === t.id ? 'bg-plum text-gold' : 'text-ink-faint'}`}
              aria-current={tab === t.id ? 'page' : undefined}
            >
              <span className={`text-xl ${tab === t.id ? 'anim-bob' : ''}`}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

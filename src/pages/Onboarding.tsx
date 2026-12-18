import { useState } from 'react'
import { NpcDialog } from '../components/NpcDialog'
import { PixelSprite } from '../components/pixel/PixelSprite'
import { MUDANG_FRAMES } from '../components/pixel/sprites'
import { sfx } from '../services/sfx'
import { useUserStore } from '../store/userStore'

export function Onboarding() {
  const setProfile = useUserStore((s) => s.setProfile)
  const [step, setStep] = useState<1 | 2>(1)
  const [nickname, setNickname] = useState('')
  const [birthdate, setBirthdate] = useState('')
  const [birthtime, setBirthtime] = useState('')
  const [unknownTime, setUnknownTime] = useState(true)

  const today = new Date().toISOString().slice(0, 10)
  const name = nickname.trim()
  const nicknameOk = name.length >= 1 && name.length <= 12
  const birthdateOk = /^\d{4}-\d{2}-\d{2}$/.test(birthdate) && birthdate >= '1900-01-01' && birthdate <= today

  const next = () => {
    if (!nicknameOk) return
    sfx.click()
    setStep(2)
  }

  const submit = () => {
    if (!nicknameOk || !birthdateOk) return
    sfx.bell()
    setProfile({ nickname: name, birthdate, birthtime: unknownTime || !birthtime ? null : birthtime })
  }

  return (
    <main className="flex min-h-dvh flex-col px-5 pb-8 pt-10">
      <div className="text-center">
        <p className="text-xs tracking-[0.35em] text-lucky">✦ TODAY'S PICKUP ✦</p>
        <h1 className="mt-2 font-[family-name:var(--font-pixel-big)] text-4xl text-gold drop-shadow-[3px_3px_0_#7b3fa8]">
          오늘의 뽑기
        </h1>
      </div>

      <div className="my-6 flex justify-center">
        <div className="anim-bob">
          <PixelSprite sprite={MUDANG_FRAMES[0]} scale={5} title="꼬마 도사" />
        </div>
      </div>

      <NpcDialog
        key={step}
        text={
          step === 1
            ? '어서와요, 여행자! 오늘 뽑기 운이 궁금해서 왔죠? 먼저 이름부터 알려줘요.'
            : `${name}님, 반가워요! 태어난 날을 알려주면 사주랑 오늘 운세를 봐줄게요.`
        }
      />

      <div className="mt-6 flex-1 space-y-5">
        {step === 1 ? (
          <label className="block">
            <span className="mb-2 block text-sm text-ink-dim">▸ 이름 (닉네임)</span>
            <input
              autoFocus
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && next()}
              maxLength={12}
              placeholder="최대 12자"
              className="px-field"
            />
          </label>
        ) : (
          <>
            <label className="block">
              <span className="mb-2 block text-sm text-ink-dim">▸ 생년월일 (양력)</span>
              <input
                type="date"
                value={birthdate}
                min="1900-01-01"
                max={today}
                onChange={(e) => setBirthdate(e.target.value)}
                className="px-field"
              />
            </label>
            <div>
              <span className="mb-2 block text-sm text-ink-dim">▸ 태어난 시간 (선택)</span>
              <input
                type="time"
                value={birthtime}
                disabled={unknownTime}
                onChange={(e) => setBirthtime(e.target.value)}
                className="px-field disabled:opacity-40"
              />
              <label className="mt-3 flex items-center gap-2 text-sm text-ink-dim">
                <input
                  type="checkbox"
                  checked={unknownTime}
                  onChange={(e) => setUnknownTime(e.target.checked)}
                  className="size-4 accent-[#ffcf4a]"
                />
                잘 모르겠어요 (시주는 빼고 볼게요)
              </label>
            </div>
          </>
        )}
      </div>

      <div className="mt-6 flex gap-2">
        {step === 2 && (
          <button onClick={() => setStep(1)} className="px-btn px-btn-ghost">
            ◀
          </button>
        )}
        <button
          disabled={step === 1 ? !nicknameOk : !birthdateOk}
          onClick={() => (step === 1 ? next() : submit())}
          className="px-btn flex-1 text-lg"
        >
          {step === 1 ? '다음 ▶' : '운명 확인하기 ✦'}
        </button>
      </div>
    </main>
  )
}

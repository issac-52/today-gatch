import { useState } from 'react'
import { useUserStore } from '../store/userStore'

export function Onboarding() {
  const setProfile = useUserStore((s) => s.setProfile)
  const [step, setStep] = useState<1 | 2>(1)
  const [nickname, setNickname] = useState('')
  const [birthdate, setBirthdate] = useState('')
  const [birthtime, setBirthtime] = useState('')
  const [unknownTime, setUnknownTime] = useState(true)

  const today = new Date().toISOString().slice(0, 10)
  const nicknameOk = nickname.trim().length >= 1 && nickname.trim().length <= 12
  const birthdateOk = /^\d{4}-\d{2}-\d{2}$/.test(birthdate) && birthdate >= '1900-01-01' && birthdate <= today

  const submit = () => {
    if (!nicknameOk || !birthdateOk) return
    setProfile({
      nickname: nickname.trim(),
      birthdate,
      birthtime: unknownTime || !birthtime ? null : birthtime,
    })
  }

  return (
    <main className="flex min-h-dvh flex-col px-6 pb-10 pt-16">
      <div className="mb-10">
        <p className="mb-3 text-sm tracking-[0.3em] text-gold/80">TODAY'S PICKUP</p>
        <h1 className="text-3xl font-bold leading-snug">
          {step === 1 ? (
            <>
              오늘의 뽑기 운,
              <br />
              <span className="text-gold">먼저 확인하고</span> 가요
            </>
          ) : (
            <>
              {nickname.trim()}님의
              <br />
              <span className="text-gold">생년월일</span>을 알려주세요
            </>
          )}
        </h1>
      </div>

      <div className="flex-1">
        {step === 1 ? (
          <label className="block">
            <span className="mb-2 block text-sm text-ink-dim">닉네임</span>
            <input
              autoFocus
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && nicknameOk && setStep(2)}
              maxLength={12}
              placeholder="최대 12자"
              className="field"
            />
          </label>
        ) : (
          <div className="space-y-6">
            <label className="block">
              <span className="mb-2 block text-sm text-ink-dim">생년월일 (필수)</span>
              <input
                type="date"
                value={birthdate}
                min="1900-01-01"
                max={today}
                onChange={(e) => setBirthdate(e.target.value)}
                className="field"
              />
            </label>

            <div>
              <span className="mb-2 block text-sm text-ink-dim">태어난 시간 (선택)</span>
              <input
                type="time"
                value={birthtime}
                disabled={unknownTime}
                onChange={(e) => setBirthtime(e.target.value)}
                className="field disabled:opacity-40"
              />
              <label className="mt-3 flex items-center gap-2 text-sm text-ink-dim">
                <input
                  type="checkbox"
                  checked={unknownTime}
                  onChange={(e) => setUnknownTime(e.target.checked)}
                  className="size-4 accent-gold"
                />
                잘 모르겠어요
              </label>
              <p className="mt-2 text-xs text-ink-faint">시간을 넣으면 운세가 조금 더 개인화돼요.</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        {step === 2 && (
          <button onClick={() => setStep(1)} className="btn-ghost">
            이전
          </button>
        )}
        <button
          disabled={step === 1 ? !nicknameOk : !birthdateOk}
          onClick={() => (step === 1 ? setStep(2) : submit())}
          className="btn-primary flex-1"
        >
          {step === 1 ? '다음' : '오늘의 운 보기'}
        </button>
      </div>
    </main>
  )
}

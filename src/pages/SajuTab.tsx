import { useMemo } from 'react'
import { NpcDialog } from '../components/NpcDialog'
import { calculateSaju, ELEMENT_HANJA, ELEMENTS, type Element, type Pillar } from '../lib/saju'
import { useSajuReading } from '../services/reading'
import type { UserProfile } from '../store/userStore'

const EL_STYLE: Record<Element, { bg: string; fg: string; stat: string }> = {
  목: { bg: '#2f9e5b', fg: '#eafff0', stat: 'STR' },
  화: { bg: '#e0394b', fg: '#fff0f0', stat: 'ATK' },
  토: { bg: '#c8902a', fg: '#fff8e0', stat: 'DEF' },
  금: { bg: '#c9c4d8', fg: '#1a1220', stat: 'CRI' },
  수: { bg: '#2f5fd0', fg: '#eaf2ff', stat: 'INT' },
}

function Tile({ char, hanja, el }: { char: string; hanja: string; el: Element }) {
  const s = EL_STYLE[el]
  return (
    <div
      className="flex aspect-square flex-col items-center justify-center shadow-[0_-3px_0_#0a0712,0_3px_0_#0a0712,-3px_0_0_#0a0712,3px_0_0_#0a0712,inset_0_-4px_0_rgba(0,0,0,.25)]"
      style={{ background: s.bg, color: s.fg }}
    >
      <span className="font-[family-name:var(--font-pixel-big)] text-2xl leading-none">{hanja}</span>
      <span className="mt-1 text-[11px] opacity-80">
        {char}·{el}
      </span>
    </div>
  )
}

function PillarCol({ label, p }: { label: string; p: Pillar | null }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-center text-xs text-ink-faint">{label}</span>
      {p ? (
        <>
          <Tile char={p.stem} hanja={p.hanja[0]} el={p.stemElement} />
          <Tile char={p.branch} hanja={p.hanja[1]} el={p.branchElement} />
        </>
      ) : (
        <>
          <div className="flex aspect-square items-center justify-center bg-[#1a1430] text-ink-faint">?</div>
          <div className="flex aspect-square items-center justify-center bg-[#1a1430] text-ink-faint">?</div>
        </>
      )}
    </div>
  )
}

export function SajuTab({ profile }: { profile: UserProfile }) {
  const saju = useMemo(() => calculateSaju(profile.birthdate, profile.birthtime), [profile.birthdate, profile.birthtime])
  const reading = useSajuReading(profile, saju)
  const rd = reading.data
  const loading = reading.status === 'loading'
  const maxCount = Math.max(...ELEMENTS.map((e) => saju.elementCounts[e]), 1)

  return (
    <div className="space-y-5 pt-3">
      {/* 칭호 */}
      <section className="anim-pop-in text-center">
        <p className="text-xs text-ink-faint">칭호 획득!</p>
        <p className="mt-1 font-[family-name:var(--font-pixel-big)] text-3xl text-gold drop-shadow-[3px_3px_0_#7b3fa8]">
          {loading ? '???' : `「${rd.title}」`}
        </p>
        <p className="mt-2 text-sm text-ink-dim">
          {saju.dayMaster.element}({ELEMENT_HANJA[saju.dayMaster.element]})의 기운 · {saju.animal}띠
        </p>
      </section>

      {/* 사주 8글자 */}
      <section className="px-box p-4">
        <h2 className="mb-3 text-gold">▣ 사주팔자</h2>
        <div className="grid grid-cols-4 gap-3">
          <PillarCol label="시주" p={saju.hour} />
          <PillarCol label="일주 (나)" p={saju.day} />
          <PillarCol label="월주" p={saju.month} />
          <PillarCol label="년주" p={saju.year} />
        </div>
        {!saju.hour && <p className="mt-3 text-[11px] text-ink-faint">태어난 시간을 몰라서 시주는 비워뒀어요</p>}
      </section>

      {/* 오행 스탯 */}
      <section className="px-box p-4">
        <h2 className="mb-3 text-gold">▣ 오행 스탯</h2>
        <ul className="space-y-2">
          {ELEMENTS.map((e) => {
            const n = saju.elementCounts[e]
            return (
              <li key={e} className="flex items-center gap-2 text-sm">
                <span className="w-12 text-ink-dim">
                  {EL_STYLE[e].stat}
                </span>
                <span className="w-10">
                  {e}
                  {ELEMENT_HANJA[e]}
                </span>
                <div className="h-4 flex-1 bg-[#0e0a19] shadow-[inset_0_2px_0_rgba(0,0,0,.5)]">
                  <div
                    className="seg-bar h-full transition-all duration-700"
                    style={{ width: `${(n / maxCount) * 100}%`, background: EL_STYLE[e].bg }}
                  />
                </div>
                <span className="w-4 text-right tabular-nums">{n}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-xs text-ink-faint">
          가장 강한 기운 <span className="text-ink">{saju.strongest}</span> · 가장 약한 기운{' '}
          <span className="text-ink">{saju.weakest}</span>
        </p>
      </section>

      <NpcDialog text={rd.summary} loading={loading} loadingText="사주를 펼쳐보는 중" />

      {/* 풀이 */}
      <section className="px-box space-y-4 p-4">
        {(
          [
            ['🧭 성격', rd.personality],
            ['⚔️ 강점', rd.strength],
            ['🛡️ 조심할 점', rd.caution],
            ['🎰 가챠 성향', rd.gachaStyle],
          ] as const
        ).map(([title, body]) => (
          <div key={title}>
            <h3 className="text-gold">{title}</h3>
            <p className="font-body mt-1 text-[14px] leading-relaxed text-ink/90">{loading ? '...' : body}</p>
          </div>
        ))}
      </section>

      {/* 장비 슬롯 */}
      <section className="grid grid-cols-2 gap-3">
        <div className="px-box p-3 text-center">
          <p className="text-xs text-ink-faint">행운의 색</p>
          <p className="mt-1 text-lg text-lucky">{loading ? '...' : rd.luckyColor}</p>
        </div>
        <div className="px-box p-3 text-center">
          <p className="text-xs text-ink-faint">행운 아이템</p>
          <p className="mt-1 text-lg text-gold">{loading ? '...' : rd.luckyItem}</p>
        </div>
      </section>

      <p className="pb-2 text-center text-[11px] leading-relaxed text-ink-faint">
        절기는 근사값으로 계산해요. 절기 전후 출생이면 월주가 다를 수 있어요.
        <br />
        재미로 봐주세요!
        {reading.status === 'ready' && reading.source === 'local' && ' · 오프라인 풀이'}
      </p>
    </div>
  )
}
